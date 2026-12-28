# Use Case

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Berlaku untuk:** versi `3.0.0`, disusun dari kode per 28 Desember 2026

Dokumen ini menjelaskan siapa yang memakai VÉRA Studio dan apa yang bisa mereka lakukan. Urutan langkah yang lebih rinci ada di [activity diagram](activity_diagram.md).

## 1. Aktor

| Aktor | Siapa | Cara dikenali sistem |
| :--- | :--- | :--- |
| **Tamu** | Pengunjung yang belum masuk | Tidak ada sesi masuk |
| **Pembeli terdaftar** | Pengunjung yang sudah masuk dengan akunnya | Sesi Supabase Auth di browser |
| **Admin** | Pemilik toko atau staf | ID akunnya ada di tabel `admins` |
| **Biteship** | Layanan luar yang memberi tarif kurir | Dipanggil oleh endpoint `/api/cek-ongkir` |

Pembeli terdaftar bisa melakukan semua hal yang bisa dilakukan tamu, kecuali memakai form lacak: `pesanan.html` langsung menampilkan daftar pesanan miliknya. Akun admin juga bisa berbelanja seperti pembeli.

## 2. Diagram Pembeli

Persegi adalah aktor, dan bentuk lonjong adalah use case. Garis utuh berarti aktor menjalankan use case itu. `include` berarti selalu ikut dijalankan, sedangkan `extend` berarti tambahan opsional.

```mermaid
flowchart LR
    Tamu["Tamu"]
    Pembeli["Pembeli terdaftar"]
    Biteship["Biteship"]

    subgraph Toko["Toko VÉRA Studio"]
        UC01(["UC-01 Melihat beranda dan top produk"])
        UC02(["UC-02 Mencari dan menyaring katalog"])
        UC03(["UC-03 Melihat detail produk"])
        UC04(["UC-04 Mengelola keranjang"])
        UC05(["UC-05 Checkout"])
        UC06(["UC-06 Menghitung ongkir"])
        UC07(["UC-07 Memakai voucher"])
        UC08(["UC-08 Melacak pesanan tanpa akun"])
        UC09(["UC-09 Mendaftar"])
        UC10(["UC-10 Masuk"])
        UC11(["UC-11 Melihat Pesanan Saya"])
        UC12(["UC-12 Menyimpan alamat"])
        UC13(["UC-13 Keluar"])
        UC14(["UC-14 Mengganti bahasa"])
        UC15(["UC-15 Mengatur ulang password"])
    end

    Tamu --- UC01
    Tamu --- UC02
    Tamu --- UC03
    Tamu --- UC04
    Tamu --- UC05
    Tamu --- UC08
    Tamu --- UC09
    Tamu --- UC10
    Tamu --- UC14
    Tamu --- UC15

    Pembeli -->|"mewarisi belanja dan bahasa"| Tamu
    Pembeli --- UC11
    Pembeli --- UC12
    Pembeli --- UC13

    UC05 -.->|include| UC06
    UC05 -.-|extend| UC07
    UC06 --- Biteship
```

## 3. Diagram Admin

Semua use case di bawah mensyaratkan admin sudah masuk (UC-10).

```mermaid
flowchart LR
    Admin["Admin"]

    subgraph Panel["Panel admin"]
        UC16(["UC-16 Melihat ringkasan toko"])
        UC17(["UC-17 Mengelola produk"])
        UC18(["UC-18 Mengubah stok"])
        UC19(["UC-19 Mengelola pesanan"])
        UC20(["UC-20 Mengelola voucher"])
        UC21(["UC-21 Mengubah pengaturan toko"])
        UC22(["Mengunggah foto produk"])
        UC23(["Mengisi nomor resi"])
    end

    Admin --- UC16
    Admin --- UC17
    Admin --- UC18
    Admin --- UC19
    Admin --- UC20
    Admin --- UC21
    UC17 -.-|extend| UC22
    UC19 -.-|extend| UC23
```

## 4. Daftar Use Case

| Kode | Use case | Aktor | Halaman |
| :--- | :--- | :--- | :--- |
| UC-01 | Melihat beranda dan top produk | Tamu, pembeli | `index.html` |
| UC-02 | Mencari, menyaring, dan mengurutkan katalog | Tamu, pembeli | `katalog.html` |
| UC-03 | Melihat detail produk (*Quick View*) | Tamu, pembeli | `index.html`, `katalog.html` |
| UC-04 | Mengelola keranjang | Tamu, pembeli | `index.html`, `katalog.html` |
| UC-05 | Checkout | Tamu, pembeli | `index.html`, `katalog.html` |
| UC-06 | Menghitung ongkir | Biteship (pendukung) | Bagian dari checkout |
| UC-07 | Memakai voucher | Tamu, pembeli | Bagian dari checkout |
| UC-08 | Melacak pesanan tanpa akun | Tamu | `pesanan.html` |
| UC-09 | Mendaftar | Tamu | `login.html` |
| UC-10 | Masuk | Tamu, lalu menjadi pembeli atau admin | `login.html` |
| UC-11 | Melihat Pesanan Saya | Pembeli | `pesanan.html` |
| UC-12 | Menyimpan alamat | Pembeli | `profil.html` |
| UC-13 | Keluar | Pembeli, admin | `profil.html`, `admin.html` |
| UC-14 | Mengganti bahasa ID atau EN | Semua | Semua halaman |
| UC-15 | Mengatur ulang password | Tamu | `login.html`, tautannya masih disembunyikan |
| UC-16 | Melihat ringkasan toko | Admin | `admin.html`, tab Ringkasan |
| UC-17 | Mengelola produk | Admin | `admin.html`, tab Produk |
| UC-18 | Mengubah stok | Admin | `admin.html`, tab Stok |
| UC-19 | Mengelola pesanan | Admin | `admin.html`, tab Pesanan |
| UC-20 | Mengelola voucher | Admin | `admin.html`, tab Voucher |
| UC-21 | Mengubah pengaturan toko | Admin | `admin.html`, tab Pengaturan |

## 5. Penjelasan Use Case Pembeli

### UC-01 Melihat beranda dan top produk

Beranda menampilkan 8 produk dengan penjualan terbanyak. Produk yang stoknya habis dilewati, dan pesanan `Menunggu Bayar` tidak dihitung sebagai penjualan.

### UC-02 Mencari dan menyaring katalog

Pengunjung mencari berdasarkan nama, kategori, atau gender, dalam bahasa Indonesia maupun Inggris. Hasilnya bisa disaring menurut gender dan kategori, lalu diurutkan menurut yang terbaru atau harga. Produk habis selalu berada di bawah. Jika tidak ada yang cocok, tersedia tombol **Reset Filter**.

### UC-03 Melihat detail produk

Pengunjung memilih varian dulu, baru ukuran. Pilihan yang habis dicoret dan tidak bisa ditekan. Tombol tambah ke keranjang baru aktif setelah varian dan ukuran terpilih.

### UC-04 Mengelola keranjang

| Bagian | Isi |
| :--- | :--- |
| **Prasyarat** | Produk masih punya stok |
| **Alur utama** | Tambah barang, ubah varian atau ukuran, atur jumlah, atau hapus barang. Subtotal dihitung ulang setiap ada perubahan |
| **Alur lain** | Jika jumlah melebihi stok, toko menampilkan sisa stok. Jika harga atau stok diubah admin, isi keranjang disesuaikan dan pembeli diberi tahu |
| **Hasil** | Isi keranjang tersimpan di tab browser itu, belum mengurangi stok |

### UC-05 Checkout

| Bagian | Isi |
| :--- | :--- |
| **Prasyarat** | Keranjang berisi minimal satu barang |
| **Alur utama** | 1. Pembeli mengisi nama, WhatsApp, email, alamat, kota, dan kode pos.<br>2. Toko menampilkan pilihan kurir (UC-06), lalu pembeli memilih satu.<br>3. Pembeli memilih Transfer Bank/VA, E-Wallet, atau COD.<br>4. Pembeli menekan **Konfirmasi & Bayar**.<br>5. Database memeriksa data, harga, stok, dan voucher.<br>6. Database mengurangi stok dan membuat pesanan.<br>7. Toko menampilkan nomor pesanan dan tautan lacak |
| **Alur lain** | Harga, stok, atau voucher berubah: pesanan tidak dibuat dan perubahannya dijelaskan.<br>Koneksi terputus: pembeli bisa mencoba lagi tanpa membuat pesanan ganda.<br>Pembeli sudah masuk: nama, email, dan alamat tersimpan terisi otomatis |
| **Hasil** | Pesanan berstatus `Menunggu Bayar`, atau langsung `Diproses` untuk COD |

Pembayaran masih simulasi. Tidak ada uang yang ditagih, dan admin yang mengubah status setelah pembayaran dianggap diterima.

### UC-06 Menghitung ongkir

Setelah kode pos 5 angka terisi, toko meminta tarif Biteship lewat `/api/cek-ongkir`. Jika layanan gagal atau tidak menjawab dalam 8 detik, toko memakai tarif perkiraan dari pengaturan admin. Kode pos yang wilayahnya tidak dikenal tidak mendapat pilihan kurir, jadi checkout belum bisa dilanjutkan.

### UC-07 Memakai voucher

Pembeli mengetik kode atau memilih voucher aktif yang tampil. Voucher ditolak jika kodenya tidak ditemukan atau belanja belum mencapai minimum. Potongan dihitung dari subtotal barang, tidak termasuk ongkir.

### UC-08 Melacak pesanan tanpa akun

Tamu memasukkan nomor pesanan dan nomor WhatsApp yang dipakai saat checkout. Jika keduanya cocok, tampil tahapan, kurir, resi, dan isi pesanan. Alamat dan email tidak ikut ditampilkan. Jika tidak cocok, pesannya sama untuk nomor pesanan yang salah maupun WhatsApp yang salah.

### UC-09 Mendaftar dan UC-10 Masuk

Pendaftaran membutuhkan nama, email, dan password minimal 8 karakter. Setelah berhasil, pembeli dibawa ke beranda. Setelah masuk, pembeli juga ke beranda, sedangkan admin ke panel admin. Pesanan yang dibuat sebagai tamu tidak otomatis masuk ke akun baru.

### UC-11 Melihat Pesanan Saya

Pembeli melihat semua pesanan yang dibuat dengan akunnya. Perubahan status dari admin tampil tanpa memuat ulang halaman.

### UC-12 Menyimpan alamat

Setiap akun menyimpan satu alamat. Alamat ini mengisi form checkout, tetapi tidak menimpa alamat yang sudah diketik.

### UC-13 Keluar

Sesi berakhir di browser itu saja. Perangkat lain tetap masuk.

### UC-14 Mengganti bahasa

Pilihan ID atau EN disimpan di browser dan berlaku di semua halaman.

### UC-15 Mengatur ulang password

Alurnya sudah dibuat, tetapi tautannya disembunyikan sampai layanan email terpasang (`VERA_RESET_EMAIL` di `js/config.js`).

## 6. Penjelasan Use Case Admin

### UC-16 Melihat ringkasan toko

Admin melihat pendapatan, jumlah pesanan, produk aktif, rata-rata pesanan, grafik 7 hari, dan 4 pesanan terbaru. Angka pesanan yang perlu diproses dan stok menipis atau habis bisa ditekan untuk membuka daftarnya. Pendapatan tidak menghitung pesanan `Menunggu Bayar`.

### UC-17 Mengelola produk

| Bagian | Isi |
| :--- | :--- |
| **Alur utama** | Tambah atau ubah nama, gender, kategori, harga, berat, foto, deskripsi, varian, ukuran, dan stok, lalu simpan |
| **Alur lain** | Nama varian atau ukuran kembar ditolak. File yang bukan gambar ditolak. Penghapusan meminta konfirmasi |
| **Aturan** | Produk butuh minimal satu varian, dan setiap varian butuh minimal satu ukuran. Stok yang tidak diubah di form mengikuti angka terbaru di database |
| **Hasil** | Perubahan langsung tampil di toko. Pesanan lama tetap menyimpan nama dan harga saat dibeli |

### UC-18 Mengubah stok

Admin mengganti angka stok langsung di tabel, per varian dan ukuran. Nilai tersimpan setelah kolom selesai diisi. Jika gagal, angkanya kembali seperti semula.

### UC-19 Mengelola pesanan

| Bagian | Isi |
| :--- | :--- |
| **Alur utama** | Cari pesanan, buka detailnya, ubah status, isi nomor resi, lalu simpan |
| **Alur lain** | Jika status `Dikirim` atau `Selesai` dipilih tanpa resi, form detail terbuka dan meminta resi |
| **Aturan** | Kurir instan tidak membutuhkan resi. Admin hanya bisa mengubah status dan resi, tidak bisa mengubah data penerima atau isi pesanan |
| **Hasil** | Waktu perubahan status tercatat otomatis dan terlihat oleh pembeli |

### UC-20 Mengelola voucher

Admin membuat voucher dengan kode, persen diskon, dan minimum belanja, lalu bisa mematikan atau menghapusnya. Menyimpan kode yang sudah ada akan memperbarui voucher tersebut.

### UC-21 Mengubah pengaturan toko

Admin mengubah nama toko, WhatsApp, email, dan tarif ongkir cadangan. Kontak hanya disimpan karena notifikasi belum terhubung.

## 7. Yang Belum Tersedia

* Pembatalan pesanan dan pengembalian stok otomatis.
* Pembayaran sungguhan.
* Notifikasi email dan WhatsApp.
* Penghapusan akun atau pesanan dari halaman. Pesanan hanya bisa dihapus lewat dashboard Supabase.
* Pengangkatan admin dari panel. Admin ditambahkan lewat dashboard Supabase.
