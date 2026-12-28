# Sitemap

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Berlaku untuk:** versi `3.0.0`, disusun dari kode per 28 Desember 2026

Dokumen ini memetakan semua halaman, isinya, dan cara berpindah di antaranya. Situs terdiri dari 7 halaman HTML dan 1 endpoint API.

## 1. Peta Halaman

Garis menunjukkan pengelompokan halaman, bukan semua tautan yang ada.

```mermaid
flowchart LR
    Situs["VÉRA Studio"]

    Situs --> Beranda["Beranda<br>index.html"]
    Situs --> Katalog["Katalog<br>katalog.html"]
    Situs --> Pesanan["Pesanan<br>pesanan.html"]
    Situs --> Akun["Akun"]
    Situs --> Privasi["Privasi dan Syarat<br>privasi.html"]
    Situs --> Admin["Panel admin<br>admin.html"]

    Beranda --> Top["Top Produk<br>#top-produk"]
    Beranda --> Tentang["Tentang<br>#tentang"]

    Pesanan --> Lacak["Lacak Pesanan<br>untuk tamu"]
    Pesanan --> Milik["Pesanan Saya<br>untuk akun yang masuk"]

    Akun --> Login["Masuk dan Daftar<br>login.html"]
    Akun --> Profil["Profil<br>profil.html"]

    Admin --> Ringkasan["Ringkasan"]
    Admin --> Produk["Produk"]
    Admin --> Stok["Stok"]
    Admin --> Order["Pesanan<br>#orders"]
    Admin --> Voucher["Voucher"]
    Admin --> Pengaturan["Pengaturan"]
```

## 2. Lapisan di Atas Halaman Toko

Quick View, keranjang, dan checkout bukan halaman tersendiri. Ketiganya terbuka di atas beranda atau katalog, jadi tidak punya alamat URL.

```mermaid
flowchart LR
    Halaman["Beranda atau Katalog"] -->|Pilih Varian| QV["Quick View"]
    QV -->|Tambah ke Keranjang| Halaman
    Halaman -->|Ikon tas| Tas["Keranjang"]
    Tas -->|Lanjut ke Checkout| Checkout["Checkout"]
    Checkout -->|Pesanan berhasil| Sukses["Halaman sukses"]
    Sukses -->|Pantau pesanan ini| Lacak["pesanan.html"]
    Sukses -->|Kembali Belanja| Halaman
```

## 3. Daftar Halaman

| Halaman | Isi | Akses |
| :--- | :--- | :--- |
| `index.html` | Hero, 8 top produk, dan tentang toko | Semua |
| `katalog.html` | Semua produk, pencarian, filter gender dan kategori, serta urutan | Semua |
| `login.html` | Masuk, daftar, lupa password, dan password baru | Semua |
| `profil.html` | Nama, email, jenis akun, alamat, dan tombol keluar | Akun yang sudah masuk |
| `pesanan.html` | Form lacak untuk tamu, atau daftar pesanan milik akun | Semua, isinya menyesuaikan |
| `privasi.html` | Data yang disimpan, layanan yang dipakai, dan syarat | Semua |
| `admin.html` | Panel pengelolaan toko dengan 6 tab | Admin |

### Isi panel admin

| Tab | Isi |
| :--- | :--- |
| **Ringkasan** | Angka penjualan, grafik 7 hari, dan pesanan terbaru |
| **Produk** | Daftar produk, dengan form tambah dan edit |
| **Stok** | Stok setiap varian dan ukuran |
| **Pesanan** | Daftar pesanan, dengan detail, status, dan resi |
| **Voucher** | Form dan daftar kode promo |
| **Pengaturan** | Nama toko, kontak, dan tarif ongkir cadangan |

## 4. Navigasi

| Lokasi | Tujuan |
| :--- | :--- |
| Bilah pengumuman di atas toko | Lacak pesanan |
| Menu utama di desktop | Katalog, Top Produk, Tentang |
| Menu utama di HP | Katalog, Top Produk, Tentang, Lacak Pesanan |
| Ikon di menu utama | Pencarian dan keranjang |
| Tautan akun | **Masuk** ke `login.html`, atau **Profil** ke `profil.html` setelah masuk |
| Footer toko | Katalog, Lacak Pesanan, Tentang, Privasi dan Syarat |
| Header `profil.html`, `pesanan.html`, dan `privasi.html` | Kembali ke toko |
| Isi `profil.html` | Pesanan Saya dan Keluar |
| Form daftar di `login.html` | Privasi dan Syarat |

Tidak ada tautan ke panel admin di toko. Admin masuk lewat `login.html` atau membuka `admin.html` langsung. Tombol ID | EN tersedia di semua halaman.

## 5. Parameter Alamat

| Alamat | Kegunaan |
| :--- | :--- |
| `katalog.html?q=mantel` | Membuka katalog dengan kata pencarian terisi |
| `index.html#top-produk` | Menuju bagian Top Produk |
| `index.html#tentang` | Menuju bagian Tentang |
| `pesanan.html#VR-1A2B3C4D` | Mengisi nomor pesanan di form lacak, atau membuka pesanan itu di Pesanan Saya |
| `admin.html#orders` | Membuka tab Pesanan. Tab lain tidak punya alamat |

## 6. Aturan Pengalihan

| Kejadian | Dialihkan ke |
| :--- | :--- |
| Pembeli berhasil masuk atau mendaftar | `index.html` |
| Admin berhasil masuk | `admin.html` |
| Tamu membuka `profil.html` | `login.html` |
| Tamu atau pembeli membuka `admin.html` | `login.html` |
| Tamu membuka `admin.html#orders` | `login.html#orders`, lalu kembali ke tab Pesanan setelah masuk sebagai admin |
| Keluar dari akun | `login.html` |

Pengalihan hanya mengatur tampilan. Data tetap dijaga aturan akses di [database](schema_database.md#6-aturan-akses).

## 7. Endpoint API

| Alamat | Metode | Kegunaan |
| :--- | :--- | :--- |
| `/api/cek-ongkir` | `POST` | Menerima `destination_postal_code`, `weight`, dan `value`, lalu mengembalikan tarif kurir dari Biteship |

Endpoint ini berjalan di Vercel dan tidak dibuka langsung oleh pengunjung.
