# VÉRA Studio

**Bahasa Indonesia** · [English](README.en.md)

**Toko fashion online lengkap dengan panel admin.** Pembeli memilih baju, memakai voucher, dan checkout. Pesanannya langsung muncul di layar pemilik toko, dan stoknya berkurang saat itu juga.

### [Buka demo online](https://vera-studio-phi.vercel.app) · [Masuk ke panel admin](https://vera-studio-phi.vercel.app/login.html) · [Bahas proyek Anda](#punya-proyek-serupa)

[![Beranda toko VÉRA Studio](docs/images/toko.png)](https://vera-studio-phi.vercel.app)

> VÉRA Studio adalah brand fiktif yang dibuat untuk portfolio. Tokonya bisa dicoba dari awal sampai akhir, tetapi pembayaran dan pengirimannya simulasi.

## Masalah yang diselesaikan

Banyak masalah toko online baru terasa setelah pesanan masuk. Proyek ini dirancang untuk menangani lima di antaranya.

| Masalah pemilik toko | Cara VÉRA Studio menanganinya |
| :--- | :--- |
| Dua orang membeli barang terakhir bersamaan | Database memeriksa stok dan membuat pesanan dalam satu langkah, jadi barang itu hanya terjual sekali |
| Pembeli terus bertanya "pesanan saya sampai mana?" | Pembeli melihat status dan nomor resi sendiri, bahkan tanpa akun |
| Harga dan stok di toko berbeda dengan catatan admin | Toko dan admin memakai satu database, dan perubahannya tampil tanpa refresh |
| Layanan cek ongkir sedang gangguan | Toko beralih ke tarif perkiraan, sehingga pembeli tetap bisa checkout |
| Setiap ganti harga atau promo harus memanggil developer | Pemilik mengatur produk, stok, voucher, dan pesanan sendiri dari panel admin |

## Pengalaman pembeli

Katalog berisi 50 produk yang bisa dicari, disaring, dan diurutkan. Pembeli memilih varian, lalu ukuran. Ukuran yang habis dicoret, jadi pembeli tahu sebelum sampai ke kasir.

![Katalog dengan filter gender dan kategori](docs/images/katalog.png)

Di halaman checkout, ringkasan pesanan selalu terlihat. Ongkir, potongan voucher, dan total dihitung ulang setiap kali pilihannya berubah.

![Checkout dengan voucher dan pilihan kurir](docs/images/checkout.png)

Tampilan HP disusun khusus untuk layar kecil: katalog dua kolom, filter yang mudah ditekan, dan menu ringkas.

<p align="center">
  <img src="docs/images/hp-katalog.png" width="300" alt="Katalog di layar HP">
  &nbsp;&nbsp;
  <img src="docs/images/hp-produk.png" width="300" alt="Detail produk di layar HP">
</p>

Pembeli juga bisa:

- belanja tanpa membuat akun, atau mendaftar untuk menyimpan alamat dan riwayat pesanan
- melacak pesanan dengan nomor pesanan dan nomor WhatsApp
- mengganti bahasa Indonesia atau Inggris di semua halaman

## Panel untuk pemilik toko

Begitu masuk, pemilik toko melihat pendapatan, pesanan yang perlu diproses, dan stok yang menipis. Angka pesanan dan stok bisa diklik untuk membuka daftarnya.

![Ringkasan penjualan di panel admin](docs/images/admin.png)

| Menu | Yang bisa dilakukan |
| :--- | :--- |
| Ringkasan | Melihat pendapatan, grafik penjualan 7 hari, dan pesanan terbaru |
| Produk | Menambah dan mengubah produk, varian, ukuran, harga, dan foto |
| Stok | Mengubah stok setiap ukuran dengan cepat |
| Pesanan | Mencari pesanan, mengubah status, dan mengisi nomor resi |
| Voucher | Membuat, mematikan, dan menghapus kode promo |
| Pengaturan | Mengubah nama toko, kontak, dan tarif ongkir cadangan |

## Coba sendiri dalam 3 menit

1. Buka [katalog](https://vera-studio-phi.vercel.app/katalog.html), lalu masukkan satu produk ke keranjang.
2. Checkout dengan **data contoh**, misalnya nama dan alamat karangan. Pakai voucher `HUTRI81` untuk potongan 17%.
3. Catat nomor pesanan yang muncul dan nomor WhatsApp contoh yang tadi diisi.
4. Buka [halaman login](https://vera-studio-phi.vercel.app/login.html) dan masuk dengan akun admin yang tertulis di sana.
5. Temukan pesanan tadi di menu Pesanan, lalu ubah statusnya menjadi `Dikirim` dan isi nomor resi contoh.
6. [Lacak pesanan itu](https://vera-studio-phi.vercel.app/pesanan.html) sebagai pembeli dan lihat statusnya berubah.

Akun admin demo terbuka untuk semua pengunjung, jadi jangan memasukkan data pribadi.

## Cara kerjanya

```mermaid
flowchart LR
    A[Toko] <--> D[(Database Supabase)]
    B[Panel admin] <--> D
    C[Lacak pesanan] <--> D
    A --> E[Layanan ongkir di Vercel]
    E --> F[Biteship]
```

| Bagian | Teknologi |
| :--- | :--- |
| Tampilan | HTML, Tailwind CSS, JavaScript tanpa framework |
| Database, akun, dan foto | Supabase (PostgreSQL) |
| Ongkir | Vercel Function dan API Biteship |
| Hosting | Vercel |

### Keamanan

- Harga, stok, dan voucher diperiksa ulang di database. Harga yang diubah lewat browser akan ditolak.
- Setiap akun pembeli hanya bisa membaca pesanan dan alamatnya sendiri.
- Hak admin diperiksa oleh database, tidak hanya disembunyikan di tampilan.
- Kunci API ongkir disimpan di server dan tidak dikirim ke browser.

### Pengujian

Sebanyak 31 test otomatis lolos pada 28 Desember 2026. Aturan akses dan checkout juga punya [uji database](supabase/tests/access.sql) tersendiri. Hasil pengujian manual, termasuk yang gagal dan yang belum diulang, tercatat di [checklist UAT](docs/uat_check.md).

## Rancangan sistem

Ini versi ringkasnya. Setiap bagian punya dokumen lengkap.

### Use case

```mermaid
flowchart LR
    Pembeli["Pembeli"]
    Admin["Admin"]
    Pembeli --- A(["Mencari dan memilih produk"])
    Pembeli --- B(["Checkout dan memakai voucher"])
    Pembeli --- C(["Melacak pesanan"])
    Pembeli --- D(["Mengelola akun dan alamat"])
    Admin --- E(["Melihat ringkasan penjualan"])
    Admin --- F(["Mengelola produk dan stok"])
    Admin --- G(["Memproses pesanan"])
    Admin --- H(["Mengatur voucher dan toko"])
```

Pembeli bisa belanja dan melacak pesanan tanpa akun. [Lihat semua use case](docs/use_case.md)

### Activity diagram

```mermaid
flowchart TD
    Mulai((Mulai)) --> Pilih["Pembeli memilih produk"]
    Pilih --> Checkout["Pembeli mengisi data, kurir, dan pembayaran"]
    Checkout --> Cek{"Harga, stok, dan<br>voucher masih cocok?"}
    Cek -->|Tidak| Ubah["Toko menjelaskan perubahannya"]
    Ubah --> Checkout
    Cek -->|Ya| Buat["Stok berkurang dan pesanan dibuat"]
    Buat --> Proses["Admin memproses dan mengirim pesanan"]
    Proses --> Lacak["Pembeli memantau status dan resi"]
    Lacak --> Selesai((Selesai))
```

[Lihat alur lengkap setiap proses](docs/activity_diagram.md)

### Sitemap

```mermaid
flowchart LR
    Situs["VÉRA Studio"] --> Beranda["Beranda"]
    Situs --> Katalog["Katalog"]
    Situs --> Pesanan["Lacak Pesanan dan Pesanan Saya"]
    Situs --> Login["Masuk dan Daftar"]
    Situs --> Profil["Profil"]
    Situs --> Privasi["Privasi dan Syarat"]
    Situs --> Admin["Panel admin"]
```

[Lihat isi halaman dan navigasinya](docs/sitemap.md)

### Schema database

```mermaid
erDiagram
    AKUN ||--o| profiles : "menyimpan alamat"
    AKUN ||--o| admins : "bisa menjadi"
    AKUN |o--o{ orders : "membuat"
    products ||--o{ product_sizes : "punya stok"
    orders ||--o{ order_events : "punya riwayat"
    vouchers |o..o{ orders : "dipakai di"
    products }o..o{ orders : "dibeli dalam"
    settings
```

`AKUN` adalah tabel akun bawaan Supabase. Garis putus-putus berarti datanya disalin ke pesanan, jadi catatan lama tidak berubah saat produk atau voucher dihapus. [Lihat kolom dan aturan aksesnya](docs/schema_database.md)

## Status saat ini

| Bagian | Status |
| :--- | :--- |
| Katalog, akun, voucher, pesanan, stok, dan admin | Tersedia di demo |
| Ongkir dari Biteship | Sudah terpasang. Kuota atau saldo akun demo habis saat dicek 28 Desember 2026, jadi toko memakai tarif perkiraan |
| Pembayaran | Simulasi |
| Email dan notifikasi WhatsApp | Belum terhubung |

Sebelum dipakai berjualan sungguhan, toko ini perlu payment gateway seperti Midtrans atau Xendit, perhitungan ongkir di server, layanan email, dan akun admin yang tertutup.

## Punya proyek serupa?

Toko ini bisa menjadi titik awal untuk brand Anda, dengan warna, produk, dan alur pesanan yang disesuaikan. Ceritakan apa yang Anda jual dan bagian mana yang paling merepotkan saat ini.

**[Lihat portfolio saya](https://alvitoprasetyo.github.io/portfolio-website/)** · **[Profil GitHub](https://github.com/alvitoprasetyo)**

---

## Untuk developer

Jalankan folder ini lewat server lokal, misalnya *Live Server* di VS Code, lalu buka `index.html`. Halaman lokal memakai database demo yang sama dengan situs online.

```powershell
npm test
```

CSS yang sudah jadi ada di `css/vera.css`. Setelah mengubah kelas Tailwind, buat ulang dengan:

```powershell
npm run css
```

<details>
<summary>Struktur folder</summary>

```text
index.html       Beranda toko dan top produk
katalog.html     Semua produk, pencarian, dan filter
admin.html       Panel admin
login.html       Masuk, daftar, dan lupa password
profil.html      Profil akun dan alamat
pesanan.html     Pesanan Saya dan lacak pesanan
privasi.html     Privasi dan Syarat
css/             Sumber gaya dan hasil jadinya
js/              Sambungan database, perilaku toko, akun, bahasa, dan modal
supabase/        Tabel, aturan akses, data awal, dan uji akses
api/             Endpoint ongkir (Vercel Function)
test/            Test otomatis
docs/            Dokumentasi
```

</details>

Dokumen lengkap: [dokumentasi teknis](docs/teknis.md), [project brief](docs/project_brief.md), dan [checklist pengujian](docs/uat_check.md).
