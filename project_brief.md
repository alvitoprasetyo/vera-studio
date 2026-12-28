# Project Brief

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Tanggal:** 28 Desember 2026

**Disiapkan oleh:** `ITO Project`

**Klien:** VÉRA Studio

**Estimasi Pengerjaan:** 7 Hari Kerja

## 1. Latar Belakang & Tujuan Proyek

**VÉRA Studio** adalah brand fashion minimalis modern yang membutuhkan kehadiran digital berupa website katalog, alur belanja online yang bersih, serta dashboard admin terpisah untuk mengelola produk dan pesanan.

**Tujuan Utama:**

* Menampilkan koleksi musiman dengan estetika *editorial minimalist* yang memperkuat citra brand.

* Memberikan pengalaman belanja yang mulus mulai dari memilih ukuran di katalog, melihat detail produk (*Quick View*), mengelola keranjang belanja, hingga proses *checkout* dengan **kalkulasi ongkos kirim real-time ke seluruh Indonesia**.

* Menyediakan **Dashboard Admin terpisah (`admin.html`)** agar pemilik toko dapat mengelola katalog produk, stok, harga, dan status pesanan secara mandiri.

* Menyiapkan fondasi yang ringan, responsif di semua perangkat, dan siap diintegrasikan ke backend/serverless untuk menjaga keamanan API Key.

## 2. Target Audiens

* **Pembeli (Frontend):** Pria & wanita usia 20–40 tahun, berdomisili di area urban/kota besar di seluruh Indonesia, yang mengutamakan estetika visual bersih dan kemudahan berbelanja di mobile maupun desktop.

* **Admin Toko (Admin Panel):** Pemilik brand & staf operasional **VÉRA Studio** yang membutuhkan antarmuka sederhana untuk memantau penjualan, mengelola produk/stok, serta memperbarui status pesanan.

## 3. Arah Desain & Suasana Visual *(Mood)*

Karena klien belum memiliki *brand guideline* resmi, arah visual berikut digunakan sebagai acuan awal sebelum dibuatkan *Style Guide* dan *Moodboard*:

* **Gaya Visual:** *Minimalist Editorial* — bersih, modern, hangat, dengan banyak ruang kosong (*whitespace*) agar fotografi produk menjadi fokus utama.

* **Nuansa Warna yang Diinginkan:** Palet warna netral dan *earthy* (hangat, lembut, dan kontras gelap untuk keterbacaan teks yang nyaman).

* **Kesan Tipografi:** Perpaduan font klasik/elegan untuk judul dan nama brand dengan font bersih modern yang mudah dibaca untuk antarmuka, tabel admin, dan deskripsi produk.

* **Referensi:** Tampilan lookbook majalah mode digital yang ringkas dan tidak ramai, dengan dashboard admin yang konsisten secara visual.

*(Catatan: Kode warna spesifik dan pilihan font final akan diusulkan serta disetujui pada tahap desain/wireframe).*

## 4. Kebutuhan Fitur Utama (Scope)

### A. Website Toko / Frontend

1. **Navigasi Sticky & Pencarian:** Navbar tetap di atas saat halaman di-scroll, dilengkapi tombol toggle pencarian produk dan badge jumlah item di tas belanja.

2. **Hero Banner Editorial:** Banner pembuka musiman dengan ajakan aksi (*Call-to-Action*) menuju katalog.

3. **Katalog Produk Responsif (4 Kolom):**

   * Filter kategori (`Semua`, `Outer`, `Atasan`, `Bawahan`, `Aksesori`).

   * Pengurutan produk (Terbaru, Harga Terendah, Harga Tertinggi).

   * Pemilihan ukuran (*size pills*) langsung di setiap kartu produk.

4. **Quick View Modal:** Pratinjau detail produk, deskripsi material, pilihan ukuran yang tersinkronisasi dengan kartu produk, dan tombol tambah ke keranjang.

5. **Slide-over Keranjang Belanja:** Ubah ukuran langsung lewat dropdown, atur kuantitas (`+`/`-`), hapus item, dan hitung subtotal otomatis.

6. **Modal Checkout 2 Kolom Interaktif:**

   * **Kolom Kiri:** Form data penerima, input kota/kode pos untuk **cek ongkos kirim real-time (API Biteship)** berbagai kurir di Indonesia (`JNE`, `J&T`, `SiCepat`, `AnterAja`, dll.), dan pilihan metode pembayaran (`Transfer Bank/VA`, `E-Wallet`, `COD`).

   * **Kolom Kanan (Ringkasan Pesanan):** Tetap diam (*sticky*) di layar desktop sehingga subtotal, ongkir, total pembayaran, dan tombol **Konfirmasi & Bayar** selalu terlihat—hanya daftar barangnya saja yang bisa di-scroll.

7. **Tampilan Konfirmasi Pesanan (*Order Success*):** Menampilkan nomor pesanan, estimasi tiba, ringkasan penerima, metode pembayaran, serta daftar item beserta ukurannya.

8. **Newsletter & Footer:** Form pendaftaran email dengan notifikasi toast interaktif.

### B. Dashboard Admin Terpisah

1. **Ringkasan Toko (Overview):** KPI total pendapatan, total pesanan, produk aktif, peringatan stok menipis, grafik penjualan 7 hari, dan daftar pesanan terbaru.

2. **Kelola Produk:** Pencarian, filter kategori, **tambah/edit/hapus produk**, atur stok & ukuran, serta tombol **Salin JSON Produk**.

3. **Kelola Pesanan:** Filter status (`Menunggu Bayar`, `Diproses`, `Dikirim`, `Selesai`), ubah status langsung dari tabel, dan modal detail pesanan.

4. **Pengaturan Toko:** Konfigurasi nama toko, nomor WhatsApp admin, email notifikasi, dan tarif ongkir cadangan.

### C. Integrasi API Ongkir Real-Time

* Menggunakan layanan **Biteship API** (melalui endpoint backend/serverless `/api/cek-ongkir` agar API Key tetap aman) untuk menghitung tarif pengiriman berdasarkan kode pos tujuan dan berat paket ke seluruh Indonesia.

## 5. Batasan Proyek (Out of Scope)

Agar ekspektasi tetap selaras, hal-hal berikut **tidak termasuk** dalam fase ini:

* Integrasi *payment gateway* asli (Midtrans/Xendit) untuk verifikasi pembayaran otomatis.

* Sistem autentikasi/login multi-user pada backend produksi & database penuh (saat ini data katalog dan pesanan di frontend/admin masih menggunakan simulasi lokal sebelum dihubungkan ke database).

* Pemotretan produk asli serta pembelian domain, hosting, dan biaya langganan/saldo API ongkir berbayar.

## 6. Rencana Timeline (7 Hari)

| Hari | Aktivitas Utama | Output | 
| :--- | :--- | :--- | 
| **Hari 1** | Finalisasi Brief, riset visual, & penyiapan struktur layout | Wireframe & Design Direction | 
| **Hari 2** | Pembuatan `index.html`: Navbar, Hero, Katalog, filter, & pilihan ukuran | Katalog interaktif penuh | 
| **Hari 3** | Pembuatan Quick View Modal & Slide-over Keranjang Belanja | Alur pilih & kelola item | 
| **Hari 4** | Pengembangan Modal Checkout 2 kolom (sticky summary) & Order Success | Alur checkout lengkap | 
| **Hari 5** | Pembuatan Dashboard Admin terpisah (`admin.html`) | Panel kelola produk & pesanan | 
| **Hari 6** | Penyusunan endpoint serverless & panduan integrasi **API Ongkir (Biteship)** + UAT | API ongkir siap & laporan UAT | 
| **Hari 7** | Revisi akhir, dokumentasi teknis, & serah terima seluruh file proyek | Proyek selesai & siap digunakan | 

## 7. Deliverables & Kriteria Keberhasilan

* **Deliverables:**

  1. `index.html` — Website toko utama VÉRA Studio.

  2. `admin.html` — Dashboard Admin terpisah VÉRA Studio.

  3. `panduan_api_ongkir.md` — Panduan & contoh endpoint serverless integrasi API Ongkir (Biteship).

  4. `dokumentasi_teknis_vera_studio.md` & `uat_vera_studio.md` — Dokumentasi teknis dan checklist pengujian.

* **Kriteria Keberhasilan:**

  * Seluruh tombol, filter, pilihan ukuran, keranjang, dan checkout di `index.html` berjalan tanpa error.

  * Bagian **Ringkasan Pesanan** pada modal checkout tidak perlu di-scroll secara keseluruhan—cukup daftar barangnya saja.

  * Fitur CRUD produk dan ubah status pesanan di `admin.html` berfungsi lancar.

  * Alur integrasi API Ongkir Biteship terdokumentasi dengan praktik keamanan API Key di sisi server.
