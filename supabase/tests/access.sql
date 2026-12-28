-- Uji aturan akses dan checkout. Semua data uji dibatalkan oleh rollback di akhir.
-- Jalankan di SQL Editor Supabase; berhasil jika hasilnya "semua lolos".
begin;

create function pg_temp.login(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', case when p_user is null then '{}' else json_build_object('sub', p_user)::text end, true);
  execute 'set local role ' || case when p_user is null then 'anon' else 'authenticated' end;
end $$;

-- true jika perintah ditolak atau tidak mengubah satu baris pun.
create function pg_temp.blocked(p_sql text) returns boolean language plpgsql as $$
declare n integer;
begin
  execute p_sql;
  get diagnostics n = row_count;
  return n = 0;
exception when others then
  return true;
end $$;

create function pg_temp.buy(p_request uuid, p_items text, p_voucher jsonb default null, p_courier text default 'JNE Reguler', p_payment text default 'COD (Bayar di Tempat)')
returns jsonb language sql as $$
  select public.place_order(p_request,
    '{"name":"Uji","phone":"0812-3456-7890","email":"uji@example.com","address":"Jl. Uji 1","city":"Bandung","postalCode":"40111"}',
    p_items::jsonb, jsonb_build_object('courier', p_courier, 'eta', '2 hari', 'price', 15000), p_payment, p_voucher)
$$;

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  boss uuid := gen_random_uuid();
  req uuid := gen_random_uuid();
  r jsonb;
  oid text;
  v_item text := '[{"productId":900001,"color":"Hitam","size":"M","qty":1,"price":100000}]';
begin
  insert into auth.users (id) values (a), (b), (boss);
  insert into public.admins values (boss);
  insert into public.products (id, name, gender, category, price, weight, image) values (900001, 'Uji', 'Male', 'Atasan', 100000, 100, 'x');
  insert into public.product_sizes values (900001, 'Hitam', 'M', 3, 1), (900001, 'Hitam', 'L', 5, 2);
  insert into public.vouchers (code, percent, min_spend, active) values ('UJI10', 10, 0, true), ('UJIMATI', 10, 0, false);

  -- Checkout
  perform pg_temp.login(a);
  r := pg_temp.buy(req, v_item, null, 'JNE Reguler', 'Transfer Bank / Virtual Account');
  oid := r #>> '{order,id}';
  assert (r ->> 'ok')::boolean and r #>> '{order,status}' = 'Menunggu Bayar', 'checkout biasa';
  assert pg_temp.buy(req, v_item) #>> '{order,id}' = oid, 'request yang sama membuat pesanan baru';
  assert (select stock from public.product_sizes where product_id = 900001 and size = 'M') = 2, 'stok berkurang sekali';
  assert not (pg_temp.buy(gen_random_uuid(), replace(v_item, '100000', '1')) ->> 'ok')::boolean, 'harga palsu diterima';
  assert not (pg_temp.buy(gen_random_uuid(), '[{"productId":900001,"color":"Hitam","size":"M","qty":2,"price":100000},{"productId":900001,"color":"Hitam","size":"M","qty":1,"price":100000}]') ->> 'ok')::boolean, 'baris kembar melebihi stok';
  assert pg_temp.blocked(format('select pg_temp.buy(gen_random_uuid(), %L)', replace(v_item, '"qty":1', '"qty":0'))), 'qty 0 diterima';
  assert pg_temp.blocked(format('select pg_temp.buy(gen_random_uuid(), %L)', replace(v_item, '"qty":1', '"qty":-1'))), 'qty negatif diterima';
  assert not (pg_temp.buy(gen_random_uuid(), v_item, '{"code":"NGAWUR","discount":10000}') ->> 'ok')::boolean, 'voucher asing diterima';
  assert not (pg_temp.buy(gen_random_uuid(), v_item, '{"code":"UJIMATI","discount":10000}') ->> 'ok')::boolean, 'voucher nonaktif diterima';
  assert not (pg_temp.buy(gen_random_uuid(), v_item, '{"code":"UJI10","discount":99999}') ->> 'ok')::boolean, 'potongan palsu diterima';
  assert (pg_temp.buy(gen_random_uuid(), v_item, '{"code":"uji10","discount":10000}') ->> 'ok')::boolean, 'voucher sah ditolak';
  assert (select count(*) from public.orders) = 2, 'pemilik melihat pesanannya';
  assert (select count(*) from public.order_events) = 2, 'pemilik melihat riwayatnya';
  assert (select count(*) from public.vouchers where code = 'UJIMATI') = 0, 'voucher nonaktif terlihat';

  -- Buyer tidak punya hak admin
  assert pg_temp.blocked('update public.products set price = 1'), 'buyer mengubah harga';
  assert pg_temp.blocked('update public.product_sizes set stock = 9'), 'buyer mengubah stok';
  assert pg_temp.blocked('update public.orders set status = ''Selesai'''), 'buyer mengubah status';
  assert pg_temp.blocked(format('insert into public.admins values (%L)', a)), 'buyer menjadi admin';
  assert pg_temp.blocked('select public.save_product(''{"name":"x"}'')'), 'buyer menyimpan produk';
  assert pg_temp.blocked('delete from public.vouchers'), 'buyer menghapus voucher';
  assert pg_temp.blocked('update public.settings set store_name = ''x'''), 'buyer mengubah pengaturan';
  insert into public.profiles (address, city, postal_code) values ('Jl. A', 'Bandung', '40111');

  -- Buyer lain
  perform pg_temp.login(b);
  assert (select count(*) from public.orders) = 0, 'buyer lain melihat pesanan';
  assert (select count(*) from public.order_events) = 0, 'buyer lain melihat riwayat';
  assert (select count(*) from public.profiles) = 0, 'buyer lain melihat alamat';

  -- Tanpa akun
  perform pg_temp.login(null);
  assert pg_temp.blocked('select * from public.orders'), 'tamu membaca pesanan';
  assert pg_temp.blocked('update public.products set price = 1'), 'tamu mengubah produk';
  assert public.track_order(oid, '6281234567890') ->> 'id' = oid, 'lacak dengan 62';
  assert public.track_order(lower(replace(oid, '#', '')), '+62 812-3456-7890') ->> 'id' = oid, 'lacak dengan +62';
  assert public.track_order(oid, '081234567890') ->> 'id' = oid, 'lacak dengan 08';
  assert public.track_order(oid, '081234567891') is null, 'lacak dengan nomor salah';
  assert not public.track_order(oid, '081234567890') ?| array['address', 'email', 'phone', 'postal_code', 'user_id'], 'lacak membuka data pribadi';

  -- Admin
  perform pg_temp.login(boss);
  assert (select count(*) from public.orders where id = oid) = 1, 'admin melihat pesanan';
  assert pg_temp.blocked(format('update public.orders set status = ''Dikirim'' where id = %L', oid)), 'dikirim tanpa resi';
  assert pg_temp.blocked(format('update public.orders set shipping = 0 where id = %L', oid)), 'admin mengubah isi pesanan';
  update public.orders set status = 'Dikirim', tracking_number = 'JX1' where id = oid;
  assert (select count(*) from public.order_events where order_id = oid) = 2, 'riwayat tercatat';
  r := pg_temp.buy(gen_random_uuid(), replace(v_item, '"M"', '"L"'), null, 'Instan');
  update public.orders set status = 'Dikirim' where id = r #>> '{order,id}';
  perform public.save_product('{"id":900001,"name":"Uji 2","gender":"Male","category":"Atasan","price":5,"weight":1,"image":"x","variants":[{"color":"Navy","sizes":[{"size":"L","stock":null,"wasColor":"Hitam","wasSize":"L"},{"size":"S","stock":7}]}]}');
  assert (select array_agg(stock order by position) from public.product_sizes where product_id = 900001) = '{4,7}', 'stok yang tidak diubah tertimpa';

  reset role;
end $$;

select 'semua lolos' as hasil;
rollback;
