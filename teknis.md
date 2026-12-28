# Dokumentasi Teknis & Panduan Pengelolaan (README)

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Tipe Aplikasi:** Single-File Frontend Storefront (`index.html`), Admin Dashboard (`admin.html`), & Serverless API Route (`/api/cek-ongkir`)

**Versi:** `2.0.0

## 1. Gambaran Umum & Arsitektur

Proyek **VÉRA Studio** terdiri dari **tiga komponen utama** yang terpisah agar ringan, mudah dikelola, dan aman saat diintegrasikan ke lingkungan produksi:

1. **`index.html` (Storefront):** Aplikasi e-commerce frontend *single-file* (HTML + Tailwind CDN + Vanilla JS) untuk pelanggan.
2. **`admin.html` (Dashboard Admin):** Antarmuka panel admin terpisah untuk memantau KPI, mengelola katalog produk, serta mengubah status pesanan.
3. **`api/cek-ongkir.js` (Serverless Endpoint):** Endpoint backend untuk menghitung tarif ongkos kirim *real-time* ke seluruh Indonesia menggunakan **Biteship API** tanpa mengekspos API Key ke browser.

```text
[index.html (Pembeli)]  <--katalog & checkout-->  [Browser State / Simulasi Lokal]
         |
         +--- POST /api/cek-ongkir (kode pos & berat) ---> [Backend Serverless]
                                                                    |
                                                          (BITESHIP_API_KEY aman di .env)
                                                                    v
                                                             [API Biteship]

[admin.html (Admin)]    <--kelola produk & pesanan--> [Simulasi Lokal + Salin JSON ke index.html]
```

## 2. Stack Teknologi

| Komponen | Teknologi / Library | Sumber |
| :--- | :--- | :--- |
| **Struktur** | HTML5 Semantik | Native |
| **Styling & Layout** | Tailwind CSS v3 | CDN (`https://cdn.tailwindcss.com`) |
| **Tipografi** | Google Fonts (`Playfair Display` & `Inter`) | Google Fonts CDN |
| **Ikon** | Inline SVG | Native (tanpa dependensi eksternal) |
| **Interaktivitas** | Vanilla JavaScript (ES6+, IIFE) | Native |
| **API Ongkir** | Biteship API (`v1/rates/couriers`) | Backend Serverless (Node.js / Vercel / Netlify) |
| **Gambar Produk** | Unsplash High-Resolution Images + `placehold.co` fallback | External CDN |

## 3. Struktur File Proyek

* `index.html` — Website toko utama VÉRA Studio (Navbar sticky, Hero Banner, Katalog 4 kolom, Filter & Sort, Pilihan Ukuran, Quick View Modal, Slide-over Keranjang Belanja, Modal Checkout 2 Kolom dengan *sticky summary*, Order Success, Newsletter).
* `admin.html` — Dashboard Admin terpisah (Ringkasan KPI & grafik penjualan 7 hari, Tabel & CRUD Produk, Salin JSON Produk, Tabel & ubah status Pesanan, Modal Detail Pesanan, Pengaturan Toko, tautan ke `index.html`).
* `api/cek-ongkir.js` — Contoh endpoint backend serverless untuk memanggil API Biteship (lihat `panduan_api_ongkir.md`).
* `project_brief_vera_studio.md` — Dokumen kebutuhan & ruang lingkup proyek.
* `uat_vera_studio.md` — Checklist pengujian UAT (35 skenario).
* `panduan_api_ongkir.md` — Panduan detail & contoh kode integrasi API ongkir Biteship.

## 4. Manajemen State JavaScript

### A. Storefront (`index.html`)
* `PRODUCTS` — Array data produk (katalog utama).
* `activeCategory` — Kategori filter yang aktif (default: `"Semua"`).
* `searchQuery` — Kata kunci pencarian dari `#search-input`.
* `sortOrder` — Mode pengurutan (`"newest"`, `"price-asc"`, `"price-desc"`).
* `selectedCardSizes` — Objek penyimpan ukuran yang dipilih pada tiap kartu produk.
* `cart` — Array item di keranjang `{ id, name, price, image, size, qty }`.
* `currentQVProduct` & `qvSelectedSize` — State produk dan ukuran pada modal Quick View.

### B. Dashboard Admin (`admin.html`)
* `products` — Array katalog produk (termasuk `stock`, `sizes`, `image`, `desc`).
* `orders` — Array pesanan simulasi beserta `items`, `courier`, `payment`, dan `status`.
* `activeOrderFilter` — Filter status pesanan (`"Semua"`, `"Menunggu Bayar"`, `"Diproses"`, `"Dikirim"`, `"Selesai"`).

## 5. Cara Menjalankan & Mengelola Proyek

### A. Menjalankan Secara Lokal
Tidak diperlukan *build tools* untuk membuka antarmuka. Cukup **klik dua kali** `index.html` atau `admin.html`, atau jalankan melalui ekstensi *Live Server* di VS Code.

### B. Mengelola Produk (via `admin.html` → `index.html`)
1. Buka `admin.html` di browser dan masuk ke tab **Produk**.
2. Tambah, edit, atau hapus produk sesuai kebutuhan.
3. Klik tombol **Salin JSON Produk**.
4. Buka `index.html` di editor, lalu ganti isi array `const PRODUCTS = [...]` dengan JSON yang baru disalin.
5. Simpan file dan *refresh* browser.

### C. Mengaktifkan API Ongkir Real-Time (Biteship)
1. Daftar akun di **Biteship** dan dapatkan API Key (*sandbox/live*).
2. Simpan API Key di file `.env` pada server/deployment:
   ```env
   BITESHIP_API_KEY=biteship_live.xxxxxxxxxxxxxxxxxxxx
   ```
3. Deploy file `api/cek-ongkir.js` (contoh di **Vercel** atau **Netlify Functions**).
4. Hubungkan input kota/kode pos pada `#checkout-form` di `index.html` ke fungsi `cekOngkirRealTime()` seperti yang dijelaskan pada `panduan_api_ongkir.md`.

### D. Mengubah Warna & Font Brand
Ubah konfigurasi pada blok `tailwind.config` di dalam tag `<head>` pada `index.html` dan `admin.html` untuk mengganti kode warna (`vera.bg`, `vera.ink`, `vera.muted`, `vera.line`, `vera.stone`) maupun font.

## 6. Keterbatasan & Catatan Keamanan

* **API Key Wajib di Backend:** Jangan pernah menaruh `BITESHIP_API_KEY` langsung di dalam `index.html` atau `admin.html` agar tidak terekspos melalui *Inspect Element*.
* **Simulasi Lokal (Client-Side):** Sebelum dihubungkan ke database produksi, perubahan produk/pesanan di `admin.html` dan transaksi checkout di `index.html` hanya tersimpan sementara di memori browser.
* **Koneksi Internet Diperlukan:** Karena menggunakan Tailwind CDN, Google Fonts, dan gambar Unsplash, perangkat membutuhkan koneksi internet agar tampilan termuat sempurna.

## 7. Rencana Pengembangan Lanjutan (Roadmap)

1. **Integrasi Database Bersama:** Hubungkan `index.html` dan `admin.html` ke database real-time (Supabase / Firebase / PostgreSQL) agar perubahan produk di admin otomatis tampil di toko tanpa salin JSON manual.
2. **Autentikasi Admin:** Tambahkan sistem login (JWT / Supabase Auth) untuk mengamankan halaman `admin.html`.
3. **Payment Gateway Asli:** Integrasikan Midtrans atau Xendit untuk verifikasi pembayaran otomatis.
4. **Build Tailwind Produksi:** Ganti Tailwind CDN dengan proses *build* lokal (Vite / PostCSS) untuk optimasi performa.