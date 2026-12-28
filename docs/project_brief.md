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

* Memberikan pengalaman belanja yang mulus mulai dari mencari produk di katalog, memilih varian dan ukuran di *Quick View*, mengelola keranjang belanja, hingga proses *checkout* dengan **kalkulasi ongkos kirim real-time ke seluruh Indonesia**.

* Menyediakan **Dashboard Admin terpisah (`admin.html`)** agar pemilik toko dapat mengelola katalog produk, stok, harga, voucher, dan status pesanan secara mandiri.

* Menyiapkan fondasi yang ringan, responsif di semua perangkat, dan terhubung ke Supabase dan endpoint serverless agar API Key tetap aman.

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

2. **Hero Banner Editorial:** Banner pembuka musiman dengan ajakan aksi (*Call-to-Action*) menuju katalog. Beranda juga menampilkan 8 produk terlaris.

3. **Katalog Produk Responsif (`katalog.html`, 4 kolom di desktop dan 2 di HP):**

   * Filter gender (`Pria`, `Wanita`, `Anak`) dan kategori (`Outer`, `Atasan`, `Bawahan`, `Dress`, `Aksesori`).

   * Pengurutan produk (Terbaru, Harga Terendah, Harga Tertinggi).

   * Tombol **Pilih Varian** di setiap kartu produk yang membuka *Quick View*.

4. **Quick View Modal:** Pratinjau detail produk, deskripsi material, pilihan varian lalu ukuran dengan stok masing-masing, dan tombol tambah ke keranjang.

5. **Slide-over Keranjang Belanja:** Ubah varian dan ukuran langsung lewat dropdown, atur kuantitas (`+`/`-`), hapus item, dan hitung subtotal otomatis.

6. **Modal Checkout 2 Kolom Interaktif:**

   * **Kolom Kiri:** Form data penerima, input kota/kode pos untuk **cek ongkos kirim real-time (API Biteship)** untuk `JNE`, `J&T`, `SiCepat`, dan `AnterAja`, kode voucher, dan pilihan metode pembayaran (`Transfer Bank/VA`, `E-Wallet`, `COD`).

   * **Kolom Kanan (Ringkasan Pesanan):** Tetap diam (*sticky*) di layar desktop sehingga subtotal, ongkir, total pembayaran, dan tombol **Konfirmasi & Bayar** selalu terlihat—hanya daftar barangnya saja yang bisa di-scroll.

7. **Tampilan Konfirmasi Pesanan (*Order Success*):** Menampilkan nomor pesanan, estimasi tiba, ringkasan penerima, metode pembayaran, serta daftar item beserta ukurannya.

8. **Footer:** Tautan ke katalog, pelacakan pesanan, serta halaman Privasi dan Syarat.

9. **Akun & Pantau Pesanan:** Daftar dan masuk (`login.html`), alamat tersimpan (`profil.html`), serta Pesanan Saya atau pelacakan tanpa akun (`pesanan.html`).

10. **Dua Bahasa:** Tombol ID | EN di semua halaman, termasuk admin.

### B. Dashboard Admin Terpisah

1. **Ringkasan Toko (Overview):** KPI total pendapatan, total pesanan, produk aktif dengan peringatan stok menipis dan habis, rata-rata keranjang, grafik penjualan 7 hari, dan daftar pesanan terbaru.

2. **Kelola Produk:** Pencarian, filter gender, kategori, dan stok, **tambah/edit/hapus produk**, upload foto, serta atur varian, ukuran, dan stok. Stok juga bisa diubah cepat di tab **Stok**.

3. **Kelola Pesanan:** Filter status (`Menunggu Bayar`, `Diproses`, `Dikirim`, `Selesai`), pencarian, ubah status langsung dari tabel, nomor resi, dan modal detail dengan riwayat status. Pembeli memantau pesanannya di `pesanan.html`.

4. **Voucher:** Buat, aktifkan atau nonaktifkan, dan hapus kode promo.

5. **Pengaturan Toko:** Konfigurasi nama toko, nomor WhatsApp admin, email notifikasi, dan tarif ongkir cadangan.

### C. Integrasi API Ongkir Real-Time

* Menggunakan layanan **Biteship API** (melalui endpoint backend/serverless `/api/cek-ongkir` agar API Key tetap aman) untuk menghitung tarif pengiriman berdasarkan kode pos tujuan dan berat paket ke seluruh Indonesia.

## 5. Batasan Proyek (Out of Scope)

Agar ekspektasi tetap selaras, hal-hal berikut **tidak termasuk** dalam fase ini:

* Integrasi *payment gateway* asli (Midtrans/Xendit) untuk verifikasi pembayaran otomatis.

* Verifikasi email dan pengiriman email otomatis.

* Pemotretan produk asli serta pembelian domain, hosting, dan biaya langganan/saldo API ongkir berbayar.

## 6. Rencana Timeline (7 Hari)

| Hari | Aktivitas Utama | Output | 
| :--- | :--- | :--- | 
| **Hari 1** | Finalisasi Brief, riset visual, & penyiapan struktur layout | Wireframe & Design Direction | 
| **Hari 2** | Pembuatan `index.html` & `katalog.html`: Navbar, Hero, Katalog, & filter | Katalog interaktif penuh | 
| **Hari 3** | Pembuatan Quick View Modal & Slide-over Keranjang Belanja | Alur pilih & kelola item | 
| **Hari 4** | Pengembangan Modal Checkout 2 kolom (sticky summary) & Order Success | Alur checkout lengkap | 
| **Hari 5** | Pembuatan Dashboard Admin terpisah (`admin.html`) | Panel kelola produk & pesanan | 
| **Hari 6** | Penyusunan endpoint serverless & panduan integrasi **API Ongkir (Biteship)** + UAT | API ongkir siap & laporan UAT | 
| **Hari 7** | Revisi akhir, dokumentasi teknis, & serah terima seluruh file proyek | Proyek selesai & siap digunakan | 

## 7. Deliverables & Kriteria Keberhasilan

* **Deliverables:**

  1. `index.html` & `katalog.html` — Website toko VÉRA Studio, beserta halaman akun, pesanan, serta Privasi dan Syarat.

  2. `admin.html` — Dashboard Admin terpisah VÉRA Studio.

  3. `api/cek-ongkir.js` — Endpoint serverless API Ongkir (Biteship), dengan panduan di `docs/teknis.md` bagian 5C.

  4. `docs/teknis.md` & `docs/uat_check.md` — Dokumentasi teknis dan checklist pengujian.

* **Kriteria Keberhasilan:**

  * Seluruh tombol, filter, pilihan varian dan ukuran, keranjang, dan checkout di `index.html` dan `katalog.html` berjalan tanpa error.

  * Bagian **Ringkasan Pesanan** pada modal checkout tidak perlu di-scroll secara keseluruhan—cukup daftar barangnya saja.

  * Fitur CRUD produk dan ubah status pesanan di `admin.html` berfungsi lancar.

  * Alur integrasi API Ongkir Biteship terdokumentasi dengan praktik keamanan API Key di sisi server.
