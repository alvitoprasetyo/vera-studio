-- Riwayat status diisi otomatis, jadi tidak bisa dilewati dari halaman.
create function public.log_order_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  return null;
end $$;
create trigger orders_log_status after insert or update of status on public.orders
  for each row execute function public.log_order_status();

-- 0812…, 62812…, dan +62 812-… dianggap nomor yang sama.
create function public.normalize_phone(p text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g'), '^(62)?0*', '')
$$;

create function public.format_rp(n bigint) returns text
language sql immutable set search_path = '' as $$
  select 'Rp ' || replace(to_char(n, 'FM999,999,999,990'), ',', '.')
$$;

create function public.order_events_json(p_id text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('status', e.status, 'at', e.at) order by e.id), '[]')
  from public.order_events e where e.order_id = p_id
$$;

-- Harga, stok, dan voucher diperiksa ulang di sini karena data dari browser bisa diubah.
-- shortcut: ongkir dari browser hanya dibatasi rentangnya, hitung di server sebelum menerima pembayaran sungguhan.
create function public.place_order(
  p_request_id uuid, p_customer jsonb, p_items jsonb, p_shipping jsonb, p_payment text, p_voucher jsonb default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_line record;
  v_voucher public.vouchers;
  v_notices text[] := '{}';
  v_items jsonb := '[]';
  v_subtotal bigint := 0;
  v_discount bigint := 0;
  v_code text := upper(trim(p_voucher ->> 'code'));
  v_shipping numeric := (p_shipping ->> 'price')::numeric;
begin
  if p_request_id is null then raise exception 'request_id wajib diisi'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));
  select * into v_order from public.orders where request_id = p_request_id;
  if found then
    return jsonb_build_object('ok', true, 'order', to_jsonb(v_order) || jsonb_build_object('events', public.order_events_json(v_order.id)));
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    return jsonb_build_object('ok', false, 'notices', jsonb_build_array('Keranjang masih kosong.'));
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_items) as i("productId" bigint, color text, size text, qty numeric, price numeric)
    where i."productId" is null or i.color is null or i.size is null or i.price is null
      or i.qty is null or i.qty <> trunc(i.qty) or i.qty not between 1 and 100
  ) then raise exception 'Isi keranjang tidak valid'; end if;

  if char_length(trim(coalesce(p_customer ->> 'name', ''))) not between 1 and 100
    or char_length(public.normalize_phone(p_customer ->> 'phone')) not between 7 and 14
    or char_length(p_customer ->> 'phone') > 30
    or coalesce(p_customer ->> 'email', '') !~ '^[^\s@]+@[^\s@]+$' or char_length(p_customer ->> 'email') > 200
    or char_length(trim(coalesce(p_customer ->> 'address', ''))) not between 1 and 300
    or char_length(trim(coalesce(p_customer ->> 'city', ''))) not between 1 and 100
    or coalesce(p_customer ->> 'postalCode', '') !~ '^[0-9]{5}$'
  then
    return jsonb_build_object('ok', false, 'notices', jsonb_build_array('Data penerima belum benar. Periksa nama, WhatsApp, email, dan alamat.'));
  end if;
  if char_length(coalesce(p_shipping ->> 'courier', '')) not between 1 and 80
    or char_length(coalesce(p_shipping ->> 'eta', '')) > 80
    or v_shipping is null or v_shipping <> trunc(v_shipping) or v_shipping not between 0 and 10000000
  then raise exception 'Data pengiriman tidak valid'; end if;
  if p_payment is null or p_payment not in ('Transfer Bank / Virtual Account', 'E-Wallet (GoPay / OVO / QRIS)', 'COD (Bayar di Tempat)') then
    raise exception 'Metode pembayaran tidak valid';
  end if;

  -- Urutan kunci tetap, supaya dua checkout tidak saling menunggu.
  perform 1 from public.products where id in (select (i ->> 'productId')::bigint from jsonb_array_elements(p_items) i)
    order by id for share;
  perform 1 from public.product_sizes s
    where (s.product_id, s.color, s.size) in (select (i ->> 'productId')::bigint, i ->> 'color', i ->> 'size' from jsonb_array_elements(p_items) i)
    order by s.product_id, s.color, s.size for update;

  -- Baris yang sama digabung dulu sebelum dibandingkan dengan stok.
  for v_line in
    select i."productId" as product_id, i.color, i.size, sum(i.qty)::integer as qty, min(i.price) as low, max(i.price) as high,
      p.name, p.price, s.stock
    from jsonb_to_recordset(p_items) as i("productId" bigint, color text, size text, qty integer, price numeric)
    left join public.product_sizes s on s.product_id = i."productId" and s.color = i.color and s.size = i.size
    left join public.products p on p.id = s.product_id
    group by i."productId", i.color, i.size, p.name, p.price, s.stock
  loop
    if v_line.stock is null then
      v_notices := v_notices || format('Barang (%s, %s) tidak lagi tersedia.', left(v_line.color, 40), left(v_line.size, 20));
      continue;
    end if;
    if v_line.stock < v_line.qty then
      v_notices := v_notices || format('Stok %s (%s, %s) tersisa %s.', v_line.name, v_line.color, v_line.size, v_line.stock);
    end if;
    if v_line.low <> v_line.price or v_line.high <> v_line.price then
      v_notices := v_notices || format('Harga %s berubah menjadi %s.', v_line.name, public.format_rp(v_line.price));
    end if;
    v_subtotal := v_subtotal + v_line.price::bigint * v_line.qty;
    v_items := v_items || jsonb_build_object('productId', v_line.product_id, 'name', v_line.name,
      'color', v_line.color, 'size', v_line.size, 'qty', v_line.qty, 'price', v_line.price);
  end loop;

  if v_code is not null then
    select * into v_voucher from public.vouchers where code = v_code and active;
    if not found then
      v_notices := v_notices || format('Voucher %s tidak berlaku.', left(v_code, 20));
    elsif v_subtotal < v_voucher.min_spend then
      v_notices := v_notices || format('Voucher %s berlaku mulai belanja %s.', v_code, public.format_rp(v_voucher.min_spend));
    else
      v_discount := round(v_subtotal * v_voucher.percent / 100.0);
      if v_discount is distinct from (p_voucher ->> 'discount')::numeric then
        v_notices := v_notices || format('Potongan voucher %s berubah.', v_code);
      end if;
    end if;
  end if;

  if cardinality(v_notices) > 0 then
    return jsonb_build_object('ok', false, 'notices', to_jsonb(v_notices));
  end if;

  update public.product_sizes s set stock = s.stock - (i ->> 'qty')::integer
    from jsonb_array_elements(v_items) i
    where s.product_id = (i ->> 'productId')::bigint and s.color = i ->> 'color' and s.size = i ->> 'size';

  insert into public.orders (id, request_id, user_id, customer, phone, email, address, city, postal_code,
    courier, eta, shipping, voucher, discount, payment, status, items)
  values (
    '#VR-' || upper(left(replace(gen_random_uuid()::text, '-', ''), 8)), p_request_id, auth.uid(),
    trim(p_customer ->> 'name'), trim(p_customer ->> 'phone'), trim(p_customer ->> 'email'),
    trim(p_customer ->> 'address'), trim(p_customer ->> 'city'), p_customer ->> 'postalCode',
    p_shipping ->> 'courier', coalesce(p_shipping ->> 'eta', ''), v_shipping::integer,
    v_code, v_discount::integer, p_payment,
    case when p_payment like 'COD%' then 'Diproses' else 'Menunggu Bayar' end, v_items
  ) returning * into v_order;

  return jsonb_build_object('ok', true, 'order', to_jsonb(v_order) || jsonb_build_object('events', public.order_events_json(v_order.id)));
end $$;

-- Untuk pembeli tanpa akun. Alamat dan email sengaja tidak ikut dikirim.
create function public.track_order(p_id text, p_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', o.id, 'created_at', o.created_at, 'customer', o.customer,
    'courier', o.courier, 'eta', o.eta, 'shipping', o.shipping, 'voucher', o.voucher, 'discount', o.discount,
    'payment', o.payment, 'status', o.status, 'tracking_number', o.tracking_number, 'items', o.items,
    'events', public.order_events_json(o.id))
  from public.orders o
  where o.id = '#VR-' || regexp_replace(upper(regexp_replace(p_id, '[^A-Za-z0-9]', '', 'g')), '^VR', '')
    and public.normalize_phone(o.phone) = public.normalize_phone(p_phone)
$$;

-- Jumlah terjual untuk urutan produk teratas, tanpa membuka isi pesanan.
create function public.sold_counts() returns table (product_id bigint, qty bigint)
language sql stable security definer set search_path = '' as $$
  select (i ->> 'productId')::bigint, sum((i ->> 'qty')::bigint)
  from public.orders o cross join lateral jsonb_array_elements(o.items) i
  where o.status <> 'Menunggu Bayar' group by 1
$$;

-- Produk dan variannya disimpan sekaligus. stock null berarti tidak diubah di form,
-- jadi stok terbaru (wasColor, wasSize) dipertahankan walaupun ada pesanan masuk saat form terbuka.
create function public.save_product(p_product jsonb) returns bigint
language plpgsql set search_path = '' as $$
declare
  v_id bigint := (p_product ->> 'id')::bigint;
  v_sizes jsonb;
begin
  if not public.is_admin() then raise exception 'Hanya admin' using errcode = '42501'; end if;
  if v_id is null then
    insert into public.products (name, gender, category, price, weight, image, description)
    values (p_product ->> 'name', p_product ->> 'gender', p_product ->> 'category', (p_product ->> 'price')::integer,
      (p_product ->> 'weight')::integer, p_product ->> 'image', coalesce(p_product ->> 'desc', ''))
    returning id into v_id;
  else
    update public.products set name = p_product ->> 'name', gender = p_product ->> 'gender', category = p_product ->> 'category',
      price = (p_product ->> 'price')::integer, weight = (p_product ->> 'weight')::integer,
      image = p_product ->> 'image', description = coalesce(p_product ->> 'desc', '')
    where id = v_id;
    if not found then raise exception 'Produk sudah dihapus'; end if;
  end if;

  select jsonb_agg(jsonb_build_object('color', v.v ->> 'color', 'size', s.s ->> 'size', 'position', v.n * 1000 + s.n,
    'stock', coalesce((s.s ->> 'stock')::integer, prev.stock, 0)))
  into v_sizes
  from jsonb_array_elements(p_product -> 'variants') with ordinality as v(v, n)
  cross join lateral jsonb_array_elements(v.v -> 'sizes') with ordinality as s(s, n)
  left join public.product_sizes prev
    on prev.product_id = v_id and prev.color = s.s ->> 'wasColor' and prev.size = s.s ->> 'wasSize';
  if v_sizes is null then raise exception 'Produk butuh minimal satu varian'; end if;

  delete from public.product_sizes where product_id = v_id;
  insert into public.product_sizes (product_id, color, size, stock, position)
  select v_id, x.color, x.size, x.stock, x.position
  from jsonb_to_recordset(v_sizes) as x(color text, size text, stock integer, position integer);
  return v_id;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.track_order(text, text), public.sold_counts(),
  public.place_order(uuid, jsonb, jsonb, jsonb, text, jsonb) to anon, authenticated;
grant execute on function public.save_product(jsonb) to authenticated;
