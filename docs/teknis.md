# Dokumentasi Teknis & Panduan Pengelolaan

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Tipe Aplikasi:** Demo portfolio: Storefront (`index.html` dan `katalog.html`), Admin Dashboard (`admin.html`), Login Demo (`login.html`), Profil (`profil.html`), Pesanan (`pesanan.html`), Privasi dan Syarat (`privasi.html`), & Serverless API Route (`/api/cek-ongkir`)

**Versi:** `3.0.0`

## 1. Gambaran Umum & Arsitektur

Toko, admin, dan halaman pesanan berbagi satu database Supabase. Halaman berbicara langsung ke database memakai kunci publik; yang menjaga data adalah aturan akses (*Row Level Security*) dan fungsi di database.

```text
[Toko, Pesanan, Admin] <--- js/store.js & js/auth.js ---> [Supabase: Postgres, Auth, Storage, Realtime]
         |
         +--- POST /api/cek-ongkir (kode pos, berat, nilai) ---> [Vercel Function] ---> [API Biteship]
                                                                  API key hanya di sini
```

Jika API ongkir gagal, toko menghitung tarif perkiraan (`estimateShipping` di `js/store.js`): tarif per kg dari Pengaturan admin, dikali faktor wilayah dari angka pertama kode pos, dengan asal Jakarta. Instan hanya untuk Jabodetabek.

## 2. Stack Teknologi

| Komponen | Teknologi / Library | Sumber |
| :--- | :--- | :--- |
| **Struktur** | HTML5 Semantik | Native |
| **Styling & Layout** | Tailwind CSS v3 | File statis `css/vera.css`, dibuat dengan `npm run css` |
| **Tipografi** | Google Fonts (`Playfair Display` & `Inter`) | Google Fonts CDN |
| **Ikon** | Inline SVG | Native (tanpa dependensi eksternal) |
| **Interaktivitas** | Vanilla JavaScript (ES6+, IIFE) | Native |
| **Database, akun, foto** | Supabase, `supabase-js` 2.121.0 | CDN dengan pemeriksaan integritas |
| **API Ongkir** | Biteship API (`v1/rates/couriers`) | Vercel Function (Node.js) |
| **Pengujian** | `node --test` | Native Node.js |
| **Gambar Produk** | Unsplash High-Resolution Images + `placehold.co` fallback | External CDN |

## 3. Struktur File Proyek

* `index.html` — Beranda: hero, 8 produk terlaris yang masih ada stoknya, dan tautan ke katalog.
* `katalog.html` — Semua produk dengan pencarian (`?q=`), filter, dan pengurutan.
* `js/toko.js` — Perilaku kedua halaman itu, termasuk HTML Quick View, keranjang, checkout, dan halaman sukses.
* `admin.html` — Admin: ringkasan, produk, stok per ukuran, pesanan, voucher, dan pengaturan.
* `login.html` — Masuk, daftar, dan lupa password.
* `pesanan.html` — Pesanan Saya untuk yang sudah masuk, atau form lacak pesanan untuk tamu.
* `profil.html` — Nama, email, jenis akun, dan alamat akun yang sedang masuk, serta tombol keluar.
* `privasi.html`: Privasi dan Syarat.
* `css/sumber.css`, `tailwind.config.js`: sumber gaya. `css/vera.css` adalah hasilnya, jangan diubah langsung.
* `js/bahasa.js` — Kamus Inggris dan tombol ID | EN untuk semua halaman.
* `js/config.js` — Alamat proyek Supabase dan kunci publiknya.
* `js/auth.js` — Pendaftaran, masuk, peran, dan alamat akun.
* `js/pesanan.js` — Tampilan tahapan dan rincian pesanan, dipakai admin dan `pesanan.html`.
* `js/store.js` — Baca dan simpan ke database, serta aturan hitung stok, voucher, ongkir perkiraan, tahapan pesanan, dan ringkasan.
* `supabase/migrations/` — Tabel, aturan akses, fungsi, dan data awal, urut menurut nama file.
* `supabase/tests/access.sql` — Uji aturan akses dan checkout.
* `js/dialog.js` — Perilaku modal: Escape, fokus keyboard, dan mengunci halaman di belakangnya.
* `api/cek-ongkir.js` — Endpoint yang memanggil Biteship.
* `test/` — Test otomatis untuk `js/store.js`, `js/auth.js`, `js/bahasa.js`, dan endpoint.
* `docs/` — Dokumen ini, `project_brief.md` (brief dan cakupan), `uat_check.md` (checklist pengujian), `use_case.md`, `activity_diagram.md`, `sitemap.md`, `schema_database.md`, serta gambar untuk `README.md`.

## 4. Manajemen Data

| Tabel | Isi | Yang bisa membaca | Yang bisa mengubah |
| :--- | :--- | :--- | :--- |
| `products`, `product_sizes` | Produk, dan stok per varian dan ukuran | Semua | Admin |
| `vouchers` | Kode, persen, minimum belanja, aktif | Semua (yang aktif) | Admin |
| `settings` | Nama toko, kontak, tarif ongkir cadangan | Semua | Admin |
| `orders` | Penerima, kurir, resi, status, salinan nama dan harga barang | Pemilik pesanan, admin | Admin: status dan resi saja |
| `order_events` | Waktu setiap perubahan status | Pemilik pesanan, admin | Otomatis oleh database |
| `profiles` | Alamat akun | Pemilik akun | Pemilik akun |
| `admins` | ID akun admin | Akun itu sendiri | Hanya lewat dashboard Supabase |

Fungsi yang bisa dipanggil halaman:

* `place_order` — Memeriksa harga, stok, dan voucher, lalu mengurangi stok dan membuat pesanan dalam satu transaksi. `request_id` yang sama tidak pernah membuat pesanan kedua.
* `track_order` — Pesanan tanpa alamat dan email, hanya jika nomor pesanan dan WhatsApp cocok.
* `sold_counts` — Jumlah terjual per produk untuk Top Produk.
* `save_product` — Khusus admin. Stok yang tidak diubah di form tetap memakai angka terbaru di database.

*Security Advisor* Supabase memberi peringatan untuk tiga fungsi pertama karena bisa dipanggil tanpa login. Itu memang disengaja.

Aturan utama:

* Pesanan ditahan jika harga, stok, atau varian berubah sejak barang masuk keranjang, atau jika potongan voucher tidak lagi sama.
* Transfer dan e-wallet mulai dari `Menunggu Bayar`; COD langsung `Diproses`.
* `Dikirim` dan `Selesai` butuh nomor resi, kecuali kurir instan.
* Pendapatan tidak menghitung pesanan `Menunggu Bayar`.
* Isi keranjang disimpan per tab di `sessionStorage` (kunci `vera-cart-v2`).
* Pesanan tamu tidak otomatis masuk ke akun yang dibuat belakangan.

### Akun

* **Buyer:** Semua pendaftar. Sesi berlaku untuk satu browser, di semua tab.
* **Admin:** Akun yang ID-nya ada di tabel `admins`. Pemeriksaan di `admin.html` hanya untuk tampilan; database menolak akun lain.
* **Tujuan:** `admin.html#orders` tetap berakhir di tab Pesanan setelah masuk. Tujuan lain diabaikan.
* **Lupa password:** Alurnya ada, tetapi tautannya disembunyikan (`VERA_RESET_EMAIL` di `js/config.js`) karena email bawaan Supabase hanya terkirim ke anggota tim proyek.

## 5. Cara Menjalankan & Mengelola Proyek

### A. Menjalankan Secara Lokal
Jalankan server lokal, misalnya *Live Server* di VS Code, lalu buka `index.html`. Data yang tampil adalah data bersama, bukan salinan lokal. Checkout memakai tarif cadangan karena endpoint ongkir hanya berjalan di Vercel.

Test otomatis (diuji dengan Node.js 26):

```powershell
npm test
```

Uji aturan akses: jalankan isi `supabase/tests/access.sql` di SQL Editor Supabase. Semua data ujinya dibatalkan otomatis; hasil yang benar adalah `semua lolos`.

### B. Mengelola Produk
Ubah produk di tab **Produk** pada `admin.html`. Klik varian di form produk untuk mengatur ukuran dan stoknya; stok juga bisa diubah cepat di tab **Stok**, dan kode promo di tab **Voucher**. Perubahan langsung tampil di toko untuk semua pengunjung.

Foto produk dikecilkan ke maksimal 800 px, lalu disimpan di Supabase Storage (`product-photos`). Foto lama tidak ikut terhapus saat diganti.

Pesanan contoh (`#VR-DEMO…`) mengisi tab **Ringkasan**. Grafiknya hanya memuat 7 hari terakhir, jadi jalankan ulang isi file `supabase/migrations/20261228082734_demo_orders.sql` lewat SQL Editor untuk memajukan tanggalnya.

### C. Mengaktifkan API Ongkir
Isi environment variable `BITESHIP_API_KEY` dan `ORIGIN_POSTAL_CODE` di pengaturan proyek Vercel, lalu deploy ulang. Untuk demo, pakai key **sandbox** (Mode Testing di dashboard Biteship): tarifnya asli dan, menurut panduan Biteship, tidak memakai kuota bulanan. Apakah saldo tetap terpakai belum dipastikan.

Jika toko tetap menampilkan "Tarif perkiraan", buka jawaban `/api/cek-ongkir` di tab Network. `503` berarti environment variable belum lengkap. `502` berarti permintaan ke Biteship gagal; jika ada, `code` berisi [kode error Biteship](https://biteship.com/id/docs/api/rates/error):

* `40000001` — API key salah.
* `40001001` — kode pos tidak dikenal, termasuk `ORIGIN_POSTAL_CODE`.
* `40001070` — ada kurir di `COURIERS` yang belum diaktifkan di dashboard.
* `42200000` atau `40200000` — kuota bulanan atau saldo habis. Situs online menjawab `40200000` saat dicek 28 Desember 2026, jadi toko memakai tarif perkiraan.

### D. Menyiapkan Akun di Supabase
1. Di **Authentication → Sign In / Providers → Email**, matikan **Confirm email** supaya pengunjung bisa langsung masuk setelah mendaftar.
2. Di **Authentication → Users**, pilih **Add user** dan buat akun admin dengan password yang kuat.
3. Di **SQL Editor**, jalankan perintah berikut dengan email akun itu:

```sql
insert into public.admins select id from auth.users where email = 'EMAIL_ADMIN';
```

Untuk mengaktifkan lupa password, pasang SMTP di Supabase, isi **Site URL** dan **Redirect URLs** dengan alamat `login.html`, lalu ubah `VERA_RESET_EMAIL` menjadi `true`.

### E. Mengubah Warna & Font Brand
Ubah warna (`vera.bg`, `vera.ink`, `vera.muted`, `vera.line`, `vera.stone`) atau font di `tailwind.config.js`, lalu jalankan `npm run css`. Jalankan juga setiap kali kelas Tailwind di HTML atau JS berubah, dan ikutkan `css/vera.css` dalam commit.

### F. Menambah Terjemahan
Tulis teks di halaman dalam bahasa Indonesia seperti biasa, lalu tambahkan pasangannya di `WORDS` pada `js/bahasa.js`. Teks yang berisi angka atau nama masuk ke `PATTERNS`. Teks tanpa pasangan tetap tampil dalam bahasa Indonesia, termasuk nama dan deskripsi produk yang baru dibuat atau diubah di admin.

Yang diterjemahkan hanya tampilan; database tetap menyimpan bahasa Indonesia. Karena itu `<option>` harus selalu punya `value`, dan jangan membaca data dari teks yang tampil. Untuk teks di luar halaman seperti `confirm()`, panggil `VeraLang.t("...")`.

## 6. Keterbatasan & Catatan Keamanan

* **Akun admin terbuka untuk umum:** Email dan password-nya tertulis di `login.html`. Siapa pun bisa mengubah produk, melihat data pemesan, dan mengganti password akun itu. Jangan dipakai untuk toko sungguhan.
* **Data pengunjung tersimpan sungguhan:** Checkout menampilkan catatan ini. Hapus pesanan uji secara berkala lewat dashboard Supabase.
* **Ongkir dikirim dari browser:** Database hanya membatasi rentangnya. Hitung ongkir di server sebelum menerima pembayaran sungguhan.
* **Checkout tanpa pembatasan jumlah:** Orang iseng bisa menghabiskan stok demo; admin bisa mengisinya lagi.
* **Email tidak diverifikasi:** Orang bisa mendaftar dengan email yang bukan miliknya. Pesanan tidak ikut terbuka, karena kepemilikannya memakai ID akun.
* **Admin memuat 1.000 pesanan terbaru:** Ringkasan tidak menghitung yang lebih lama.
* **Paket gratis Supabase bisa dijeda** jika lama tidak dipakai. Aktifkan lagi lewat dashboard.
* **Simulasi:** Pembayaran serta notifikasi email dan WhatsApp tidak benar-benar dikirim. Resi diketik manual.
* **API key hanya di server:** Jangan menaruh `BITESHIP_API_KEY` di file HTML atau file yang di-commit.
* **Endpoint ongkir publik:** Tidak ada pembatasan jumlah permintaan. Pakai saldo Biteship kecil tanpa isi ulang otomatis.
* **Koneksi internet diperlukan** untuk Supabase, Google Fonts, dan gambar Unsplash.

## 7. Rencana Pengembangan Lanjutan (Roadmap)

1. **Ongkir dihitung di server**, syarat sebelum pembayaran sungguhan.
2. **SMTP** untuk lupa password dan notifikasi pesanan.
3. **Payment gateway** seperti Midtrans atau Xendit.
