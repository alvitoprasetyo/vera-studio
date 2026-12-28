-- Pesanan contoh supaya Ringkasan admin terisi. Semua nama, nomor, dan alamat fiktif.
-- Tanggalnya dihitung dari hari dijalankan. Jalankan ulang isi file ini di SQL Editor untuk menyegarkan
-- grafik 7 hari; hanya pesanan #VR-DEMO yang diganti. Stok tidak ikut berubah.
delete from public.orders where id like '#VR-DEMO%';

insert into public.orders (id, request_id, created_at, customer, phone, email, address, city, postal_code,
  courier, eta, shipping, voucher, discount, payment, status, tracking_number, items)
select '#VR-DEMO' || lpad(v.n::text, 4, '0'), gen_random_uuid(),
  least(((now() at time zone 'Asia/Jakarta')::date - v.days_ago + v.at) at time zone 'Asia/Jakarta', now() - (30 - v.n) * interval '1 minute'),
  v.customer, '0812000000' || lpad(v.n::text, 2, '0'), 'pembeli' || v.n || '@example.com',
  'Jl. Contoh No. ' || v.n, v.city, v.postal_code, v.courier, v.eta, v.shipping,
  case when v.promo then 'HUTRI81' end, case when v.promo then round(i.subtotal * 0.17) else 0 end,
  case v.pay when 'VA' then 'Transfer Bank / Virtual Account' when 'EW' then 'E-Wallet (GoPay / OVO / QRIS)' else 'COD (Bayar di Tempat)' end,
  v.status, case when v.status in ('Dikirim', 'Selesai') and v.courier <> 'Instan' then 'DEMO' || lpad(v.n::text, 8, '0') end, i.items
from (values
  (1, 6, time '09:12', 'Nadia Prameswari', 'Jakarta Selatan', '12190', 'Reguler', '1–2 hari kerja', 15000, false, 'VA', 'Selesai', '{"5": 1, "25": 1}'::jsonb),
  (2, 6, time '14:40', 'Raka Mahendra', 'Bandung', '40111', 'Reguler', '2–3 hari kerja', 18000, false, 'EW', 'Selesai', '{"10": 1, "20": 1}'),
  (3, 6, time '19:25', 'Sinta Wulandari', 'Surabaya', '60226', 'Ekspres', '1–2 hari kerja', 51000, true, 'VA', 'Selesai', '{"1": 1}'),
  (4, 5, time '10:05', 'Dimas Aryanto', 'Tangerang', '15117', 'Reguler', '1–2 hari kerja', 15000, false, 'COD', 'Selesai', '{"9": 2, "19": 1}'),
  (5, 5, time '16:30', 'Laras Kinanti', 'Yogyakarta', '55281', 'Reguler', '2–4 hari kerja', 22500, false, 'EW', 'Selesai', '{"27": 1, "31": 1}'),
  (6, 4, time '08:50', 'Bagas Nugraha', 'Jakarta Pusat', '10310', 'Instan', 'Tiba hari ini', 45000, false, 'EW', 'Selesai', '{"16": 1, "3": 1}'),
  (7, 4, time '12:15', 'Maya Anindita', 'Denpasar', '80234', 'Reguler', '3–5 hari kerja', 36000, false, 'VA', 'Selesai', '{"33": 1, "24": 1}'),
  (8, 4, time '20:10', 'Yusuf Hidayat', 'Bekasi', '17141', 'Reguler', '1–2 hari kerja', 15000, true, 'VA', 'Selesai', '{"35": 2, "49": 1}'),
  (9, 3, time '09:35', 'Citra Maharani', 'Semarang', '50241', 'Reguler', '2–4 hari kerja', 22500, false, 'VA', 'Dikirim', '{"29": 1}'),
  (10, 3, time '13:55', 'Fajar Setiawan', 'Medan', '20112', 'Ekspres', '2–3 hari kerja', 78000, false, 'EW', 'Dikirim', '{"15": 1, "20": 1}'),
  (11, 3, time '18:20', 'Intan Permata', 'Jakarta Barat', '11530', 'Instan', 'Tiba hari ini', 45000, false, 'EW', 'Selesai', '{"5": 1, "34": 1}'),
  (12, 2, time '10:45', 'Galih Pratama', 'Makassar', '90111', 'Reguler', '5–8 hari kerja', 54000, false, 'VA', 'Dikirim', '{"13": 1, "21": 1}'),
  (13, 2, time '15:05', 'Putri Ayuningtyas', 'Malang', '65111', 'Reguler', '3–4 hari kerja', 25500, false, 'COD', 'Dikirim', '{"42": 1, "50": 1}'),
  (14, 1, time '08:30', 'Hendra Wijaya', 'Jakarta Utara', '14240', 'Ekspres', '1 hari kerja', 30000, false, 'VA', 'Diproses', '{"17": 1, "3": 1, "9": 1}'),
  (15, 1, time '12:40', 'Rani Oktaviani', 'Bogor', '16121', 'Reguler', '1–2 hari kerja', 15000, true, 'EW', 'Diproses', '{"27": 1, "5": 1}'),
  (16, 1, time '17:15', 'Teguh Santoso', 'Palembang', '30126', 'Reguler', '3–5 hari kerja', 30000, false, 'VA', 'Diproses', '{"8": 1, "22": 1}'),
  (17, 1, time '21:00', 'Vina Larasati', 'Balikpapan', '76112', 'Reguler', '4–6 hari kerja', 42000, false, 'VA', 'Menunggu Bayar', '{"32": 1}'),
  (18, 0, time '08:20', 'Arif Kurniawan', 'Depok', '16424', 'Reguler', '1–2 hari kerja', 15000, false, 'EW', 'Diproses', '{"10": 1, "3": 1, "19": 1}'),
  (19, 0, time '10:55', 'Dewi Lestari', 'Jakarta Timur', '13220', 'Ekspres', '1 hari kerja', 30000, false, 'COD', 'Diproses', '{"5": 1, "26": 1}'),
  (20, 0, time '13:10', 'Bima Saputra', 'Bandung', '40115', 'Reguler', '2–3 hari kerja', 18000, false, 'VA', 'Menunggu Bayar', '{"14": 1, "9": 1}')
) as v (n, days_ago, at, customer, city, postal_code, courier, eta, shipping, promo, pay, status, products)
cross join lateral (
  select jsonb_agg(jsonb_build_object('productId', p.id, 'name', p.name, 'color', s.color, 'size', s.size,
      'qty', q.value::integer, 'price', p.price) order by p.id) as items,
    sum(p.price * q.value::integer) as subtotal
  from jsonb_each_text(v.products) q
  join public.products p on p.id = q.key::bigint
  cross join lateral (select color, size from public.product_sizes where product_id = p.id order by stock = 0, position limit 1) s
) i
where i.items is not null;

-- Trigger mencatat status akhir dengan waktu sekarang; ganti dengan riwayat yang runtut.
delete from public.order_events where order_id like '#VR-DEMO%';
insert into public.order_events (order_id, status, at)
select o.id, e.status, least(o.created_at + case when o.courier = 'Instan' then e.instant else e.after end, now())
from public.orders o
join (values
  (1, 'Menunggu Bayar', interval '0', interval '0'),
  (2, 'Diproses', interval '25 minutes', interval '10 minutes'),
  (3, 'Dikirim', interval '20 hours', interval '1 hour'),
  (4, 'Selesai', interval '3 days', interval '3 hours')
) as e (step, status, after, instant)
  on e.step <= array_position(array['Menunggu Bayar', 'Diproses', 'Dikirim', 'Selesai'], o.status)
  and (e.step > 1 or o.payment not like 'COD%')
where o.id like '#VR-DEMO%'
order by o.created_at, e.step;
