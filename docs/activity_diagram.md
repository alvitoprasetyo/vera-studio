# Activity Diagram

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Berlaku untuk:** versi `3.0.0`, disusun dari kode per 28 Desember 2026

Dokumen ini menggambarkan urutan kerja proses utama. Kode `UC-xx` merujuk ke [dokumen use case](use_case.md).

**Cara membaca:** lingkaran adalah awal atau akhir, persegi adalah kegiatan, dan belah ketupat adalah keputusan.

Di diagram 2, 3, 4, 6, dan 7, warna dan garis tepi menunjukkan pelakunya:

| Tampilan | Pelaku |
| :--- | :--- |
| Krem, garis putus-putus | Pembeli, pengunjung, atau admin |
| Putih, garis tipis | Halaman di browser, termasuk layanan masuk Supabase di diagram 4 |
| Biru, garis tebal | Database di diagram 2, 6, dan 7, atau endpoint Vercel di diagram 3 |

## 1. Memilih Barang sampai Keranjang

Mencakup UC-01 sampai UC-04.

```mermaid
flowchart TD
    Mulai((Mulai)) --> Buka["Buka beranda atau katalog"]
    Buka --> Cari["Cari, saring, atau urutkan produk"]
    Cari --> Ada{"Ada produk<br>yang cocok?"}
    Ada -->|Tidak| Reset["Reset filter"]
    Reset --> Cari
    Ada -->|Ya| Detail["Buka Quick View"]
    Detail --> Habis{"Semua varian<br>habis?"}
    Habis -->|Ya| Cari
    Habis -->|Tidak| Varian["Pilih varian"]
    Varian --> Ukuran["Pilih ukuran yang masih ada"]
    Ukuran --> Cukup{"Jumlah di keranjang<br>masih di bawah stok?"}
    Cukup -->|Tidak| Sisa["Tampilkan sisa stok"]
    Sisa --> Varian
    Cukup -->|Ya| Masuk["Barang masuk keranjang"]
    Masuk --> Lagi{"Belanja lagi?"}
    Lagi -->|Ya| Cari
    Lagi -->|Tidak| Atur["Periksa keranjang:<br>varian, jumlah, hapus"]
    Atur --> Selesai((Lanjut checkout))
```

**Penjelasan**

* Memasukkan barang ke keranjang belum mengurangi stok. Stok baru berkurang saat pesanan dibuat.
* Barang dengan produk, varian, dan ukuran yang sama digabung menjadi satu baris.
* Jika admin mengubah harga atau stok, keranjang menyesuaikan diri dan menampilkan pemberitahuan.

## 2. Checkout

Mencakup UC-05 dan UC-07. Perhitungan ongkir dijelaskan di bagian 3.

```mermaid
flowchart TD
        Mulai((Mulai)) --> Isi["Isi data penerima"]
        Pilih["Pilih kurir dan metode pembayaran"]
        Voucher["Masukkan voucher, jika ada"]
        Kirim["Tekan Konfirmasi & Bayar"]
        Catat((Selesai))
        Ongkir["Hitung ongkir dari kode pos"]
        Total["Tampilkan potongan dan total"]
        Kunci["Kunci form dan kirim pesanan<br>dengan request_id"]
        Jawab{"Jawaban<br>diterima?"}
        Putus["Tampilkan pesan koneksi terputus"]
        Tolak["Tampilkan masalah dan<br>muat data terbaru"]
        Sukses["Kosongkan keranjang dan<br>tampilkan nomor pesanan"]
        Pernah{"request_id<br>sudah pernah masuk?"}
        Lama["Ambil pesanan yang sudah ada"]
        Kunci2["Kunci baris produk dan stok"]
        Sah{"Data, harga, stok, dan<br>voucher masih cocok?"}
        Gagal["Batalkan tanpa mengubah data"]
        Kurangi["Kurangi stok"]
        COD{"Bayar<br>dengan COD?"}
        Proses["Buat pesanan: Diproses"]
        Tunggu["Buat pesanan: Menunggu Bayar"]
        Riwayat["Catat riwayat status"]
    Isi --> Ongkir --> Pilih --> Voucher --> Total --> Kirim --> Kunci --> Pernah
    Pernah -->|Ya| Lama --> Jawab
    Pernah -->|Belum| Kunci2 --> Sah
    Sah -->|Tidak| Gagal --> Jawab
    Sah -->|Ya| Kurangi --> COD
    COD -->|Ya| Proses --> Riwayat
    COD -->|Tidak| Tunggu --> Riwayat
    Riwayat --> Jawab
    Jawab -->|Tidak| Putus --> Kirim
    Jawab -->|Ditolak| Tolak --> Isi
    Jawab -->|Berhasil| Sukses --> Catat

    classDef pengguna fill:#f3e9dc,stroke:#7a5c3a,color:#1a1a1a,stroke-dasharray:4 3
    classDef halaman fill:#ffffff,stroke:#1a1a1a,color:#1a1a1a
    classDef server fill:#dfe9f3,stroke:#2f5577,color:#1a1a1a,stroke-width:3px
    class Mulai,Isi,Pilih,Voucher,Kirim,Catat pengguna
    class Ongkir,Total,Kunci,Jawab,Putus,Tolak,Sukses halaman
    class Pernah,Lama,Kunci2,Sah,Gagal,Kurangi,COD,Proses,Tunggu,Riwayat server
```

**Penjelasan**

* **Pemeriksaan ulang di database.** Data dari browser bisa diubah pengunjung, jadi harga, stok, dan voucher diperiksa lagi sebelum pesanan dibuat.
* **Barang terakhir.** Baris stok dikunci selama pemeriksaan. Pembeli kedua menunggu, lalu mendapat pesan bahwa stoknya sudah berkurang.
* **Semua atau tidak sama sekali.** Pengurangan stok dan pembuatan pesanan berada dalam satu transaksi.
* **Tidak ada pesanan ganda.** Percobaan ulang dengan isi yang sama memakai `request_id` yang sama, sehingga database mengembalikan pesanan pertama.
* **Pengecualian ongkir.** Database hanya memeriksa rentang ongkir, bukan tarif sebenarnya. Ini harus diperbaiki sebelum menerima pembayaran sungguhan.

## 3. Menghitung Ongkir

Mencakup UC-06.

```mermaid
flowchart TD
        Mulai((Mulai)) --> Pos{"Kode pos<br>5 angka?"}
        Pos -->|Belum| Minta["Minta kode pos"]
        Minta --> Pos
        Pos -->|Ya| Minta2["Kirim kode pos, berat, dan nilai barang"]
        Dapat{"Tarif diterima<br>dalam 8 detik?"}
        Langsung["Tampilkan tarif dari kurir"]
        Wilayah{"Wilayah kode pos<br>dikenal?"}
        Perkiraan["Tampilkan tarif perkiraan"]
        Salah["Minta pembeli memeriksa kode pos"]
        Selesai((Pilih kurir))
        Siap{"Data sah dan<br>API key terpasang?"}
        Panggil["Minta tarif ke Biteship,<br>maksimal 6 detik"]
        Berhasil{"Biteship<br>berhasil menjawab?"}
        Urut["Urutkan dari yang termurah"]
        Galat["Kirim kode galat"]
    Minta2 --> Siap
    Siap -->|Tidak| Galat
    Siap -->|Ya| Panggil --> Berhasil
    Berhasil -->|Tidak| Galat
    Berhasil -->|Ya| Urut --> Dapat
    Galat --> Dapat
    Dapat -->|Ya| Langsung --> Selesai
    Dapat -->|Tidak| Wilayah
    Wilayah -->|Ya| Perkiraan --> Selesai
    Wilayah -->|Tidak| Salah --> Pos

    classDef halaman fill:#ffffff,stroke:#1a1a1a,color:#1a1a1a
    classDef server fill:#dfe9f3,stroke:#2f5577,color:#1a1a1a,stroke-width:3px
    class Mulai,Pos,Minta,Minta2,Dapat,Langsung,Wilayah,Perkiraan,Salah,Selesai halaman
    class Siap,Panggil,Berhasil,Urut,Galat server
```

**Penjelasan**

* Endpoint menjadi perantara supaya API key Biteship tidak sampai ke browser.
* Tarif perkiraan dihitung dari tarif cadangan admin, berat yang dibulatkan ke atas per kg, dan wilayah dari angka pertama kode pos.
* Pilihan **Instan** pada tarif perkiraan hanya muncul untuk kode pos berawalan 1.
* Ongkir dihitung ulang jika kode pos, berat, atau nilai barang berubah.

## 4. Mendaftar dan Masuk

Mencakup UC-09 dan UC-10.

```mermaid
flowchart TD
        Mulai((Mulai)) --> Punya{"Sudah punya<br>akun?"}
        Punya -->|Belum| Daftar["Isi nama, email, dan password"]
        Punya -->|Sudah| Masuk["Isi email dan password"]
        Valid{"Isian<br>benar?"}
        Buat{"Akun berhasil<br>dibuat?"}
        Cocok{"Email dan<br>password cocok?"}
        PesanD["Tampilkan alasan gagal"]
        PesanM["Tampilkan alasan gagal"]
        Peran{"ID ada di<br>tabel admins?"}
    Daftar --> Valid
    Valid -->|Tidak| PesanD
    Valid -->|Ya| Buat
    Buat -->|Tidak| PesanD
    PesanD --> Daftar
    Buat -->|Ya| Peran
    Masuk --> Cocok
    Cocok -->|Tidak| PesanM --> Masuk
    Cocok -->|Ya| Peran
    Peran -->|Ya| Panel((Panel admin))
    Peran -->|Tidak| Beranda((Beranda toko))

    classDef pengguna fill:#f3e9dc,stroke:#7a5c3a,color:#1a1a1a,stroke-dasharray:4 3
    classDef halaman fill:#ffffff,stroke:#1a1a1a,color:#1a1a1a
    class Mulai,Punya,Daftar,Masuk pengguna
    class Valid,Buat,Cocok,PesanD,PesanM,Peran,Panel,Beranda halaman
```

**Penjelasan**

* Semua pendaftar menjadi pembeli. Status admin hanya diberikan lewat dashboard Supabase.
* Pemeriksaan peran di halaman hanya menentukan tujuan. Hak akses sebenarnya dijaga database.
* Diagram ini mengikuti pengaturan demo, yaitu konfirmasi email dimatikan. Jika dinyalakan, pendaftar harus membuka email dulu sebelum masuk.

## 5. Memantau Pesanan

Mencakup UC-08 dan UC-11.

```mermaid
flowchart TD
    Mulai((Mulai)) --> Buka["Buka halaman pesanan"]
    Buka --> Sesi{"Sudah masuk?"}
    Sesi -->|Ya| Daftar["Tampilkan semua pesanan akun ini"]
    Daftar --> Pilih["Buka salah satu pesanan"]
    Pilih --> Rinci["Lihat tahapan, resi, dan isi pesanan"]
    Rinci --> Selesai((Selesai))
    Sesi -->|Belum| Isi["Isi nomor pesanan dan WhatsApp"]
    Isi --> Cocok{"Keduanya<br>cocok?"}
    Cocok -->|Ya| Rinci
    Cocok -->|Tidak| Pesan["Tampilkan: pesanan tidak ditemukan"]
    Pesan --> Isi
```

**Penjelasan**

* Format WhatsApp `0812…`, `62812…`, dan `+62 812-…` dianggap nomor yang sama.
* Tautan dari halaman sukses sudah membawa nomor pesanan, jadi tamu cukup mengisi WhatsApp.
* Halaman **Pesanan Saya** diperbarui otomatis saat status berubah. Hasil lacak tamu tidak, jadi tamu perlu menekan **Lacak** lagi.

## 6. Admin Memproses Pesanan

Mencakup UC-19.

```mermaid
flowchart TD
        Mulai((Mulai)) --> Cari["Cari atau saring pesanan"]
        Cari --> Status["Pilih status baru"]
        Resi["Isi nomor resi di detail pesanan"]
        Butuh{"Dikirim atau Selesai,<br>bukan kurir instan,<br>dan resi kosong?"}
        Minta["Buka detail dan minta nomor resi"]
        Kabar["Tampilkan pesan berhasil"]
        Galat["Tampilkan pesan gagal"]
        Izin{"Akun admin dan<br>data sah?"}
        Simpan["Simpan status dan resi"]
        Catat["Trigger mencatat waktu<br>jika status berubah"]
    Status --> Butuh
    Butuh -->|Ya| Minta --> Resi --> Butuh
    Butuh -->|Tidak| Izin
    Izin -->|Tidak| Galat --> Cari
    Izin -->|Ya| Simpan --> Catat --> Kabar --> Selesai((Selesai))

    classDef pengguna fill:#f3e9dc,stroke:#7a5c3a,color:#1a1a1a,stroke-dasharray:4 3
    classDef halaman fill:#ffffff,stroke:#1a1a1a,color:#1a1a1a
    classDef server fill:#dfe9f3,stroke:#2f5577,color:#1a1a1a,stroke-width:3px
    class Mulai,Cari,Status,Resi pengguna
    class Butuh,Minta,Kabar,Galat,Selesai halaman
    class Izin,Simpan,Catat server
```

### Urutan status pesanan

```mermaid
stateDiagram-v2
    state "Menunggu Bayar" as Menunggu
    [*] --> Menunggu: Transfer atau e-wallet
    [*] --> Diproses: COD
    Menunggu --> Diproses: Pembayaran diterima
    Diproses --> Dikirim: Resi diisi, kecuali kurir instan
    Dikirim --> Selesai: Pesanan sampai
    Selesai --> [*]
```

**Penjelasan**

* Diagram status menunjukkan urutan kerja yang diharapkan. Sistem tidak memaksanya: admin bisa melompati atau memundurkan status, misalnya untuk memperbaiki salah pilih.
* Aturan yang benar-benar dipaksakan database hanya satu, yaitu resi wajib untuk `Dikirim` dan `Selesai` selain kurir instan.
* Tidak ada status batal, dan mengubah status tidak mengembalikan stok.

## 7. Admin Menyimpan Produk

Mencakup UC-17.

```mermaid
flowchart TD
        Mulai((Mulai)) --> Form["Buka form tambah atau edit"]
        Form --> Isi["Isi data, varian, ukuran, dan stok"]
        Isi --> Simpan["Tekan Simpan Produk"]
        Valid{"Isian lengkap dan<br>tidak ada nama kembar?"}
        Tandai["Tandai kolom yang salah"]
        Foto{"Ada foto<br>baru?"}
        Unggah["Unggah foto yang sudah dikecilkan"]
        Pesan["Tampilkan pesan gagal,<br>form tetap terbuka"]
        Tutup["Tutup form dan tampilkan data terbaru"]
        Izin{"Akun admin dan<br>data sah?"}
        Produk["Simpan data produk"]
        Stok["Simpan varian dan ukuran,<br>pertahankan stok yang tidak diubah"]
    Simpan --> Valid
    Valid -->|Tidak| Tandai --> Isi
    Valid -->|Ya| Foto
    Foto -->|Ya| Unggah --> Terunggah{"Berhasil<br>diunggah?"}
    Terunggah -->|Tidak| Pesan
    Terunggah -->|Ya| Izin
    Foto -->|Tidak| Izin
    Izin -->|Tidak| Pesan --> Isi
    Izin -->|Ya| Produk --> Stok --> Tutup --> Selesai((Selesai))

    classDef pengguna fill:#f3e9dc,stroke:#7a5c3a,color:#1a1a1a,stroke-dasharray:4 3
    classDef halaman fill:#ffffff,stroke:#1a1a1a,color:#1a1a1a
    classDef server fill:#dfe9f3,stroke:#2f5577,color:#1a1a1a,stroke-width:3px
    class Mulai,Form,Isi,Simpan pengguna
    class Valid,Tandai,Foto,Unggah,Pesan,Tutup,Terunggah,Selesai halaman
    class Izin,Produk,Stok server
```

**Penjelasan**

* Produk, varian, dan ukuran disimpan dalam satu transaksi, jadi produk tidak pernah tersimpan setengah.
* Pesanan bisa masuk saat form masih terbuka. Karena itu, stok yang tidak disentuh admin memakai angka terbaru di database, bukan angka saat form dibuka.
* Toko yang sedang dibuka pengunjung ikut diperbarui lewat Supabase Realtime.
