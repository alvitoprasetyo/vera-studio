# User Acceptance Testing (UAT) Checklist

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**File yang Diuji:** `index.html`, `admin.html`, & endpoint `/api/cek-ongkir`

**Perangkat / Browser:** `Chrome Desktop`

**Pengujian ulang:** 28 Desember 2026, browser bawaan aplikasi Claude (Chromium), server lokal, jawaban API ongkir tiruan

## Panduan Pengisian Status

* **PASS (`[x]`):** Fitur berjalan sesuai hasil yang diharapkan tanpa kendala.
* **FAIL (`[ ]`):** Ditemukan bug atau ketidaksesuaian (tuliskan detail di kolom Catatan).
* **N/A:** Tidak berlaku / dilewati.

## 1. Navigasi, Pencarian & Tampilan Umum (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-01** | Navigasi Sticky | Scroll halaman ke bawah menuju katalog & footer | Header tetap menempel (*sticky*) di bagian atas layar | `[x]` | PASS |
| **UAT-02** | Toggle Pencarian | Klik ikon kaca pembesar di navbar, ketik "Mantel", lalu klik Tutup | Bar pencarian terbuka, katalog menyaring produk sesuai kata kunci, dan bar bisa ditutup | `[x]` | PASS |
| **UAT-03** | Empty State Pencarian | Ketik kata kunci acak yang tidak ada (misal: "Sepatu") | Muncul pesan *"Produk tidak ditemukan"* dan tombol **Reset Filter** berfungsi | `[x]` | PASS |
| **UAT-04** | Hero Banner CTA | Klik tombol **Lihat Koleksi** pada hero banner | Halaman menggulir halus (*smooth scroll*) menuju bagian katalog | `[x]` | PASS |
| **UAT-05** | Form Newsletter | Masukkan email valid di footer dan klik **Daftar** | Muncul notifikasi toast konfirmasi pendaftaran dan kolom email kembali kosong | `[x]` | PASS |

## 2. Katalog Produk, Filter & Pemilihan Ukuran (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-06** | Filter Kategori | Klik filter `Outer`, `Atasan`, `Bawahan`, `Aksesori`, lalu `Semua` | Jumlah produk dan tampilan grid berubah sesuai kategori yang dipilih | `[x]` | PASS |
| **UAT-07** | Pengurutan Harga | Pilih **Harga Terendah** dan **Harga Tertinggi** pada dropdown sort | Urutan produk berubah otomatis sesuai harga | `[x]` | PASS |
| **UAT-08** | Pilih Ukuran di Kartu | Klik tombol ukuran (misal `L`) langsung pada kartu produk | Tombol `L` aktif (berwarna gelap) dan label `Ukuran:` ikut berubah menjadi `L` | `[x]` | PASS |
| **UAT-09** | Produk One Size | Lihat kartu produk kategori `Aksesori` (Tote Bag / Kacamata) | Hanya menampilkan ukuran `One Size` secara rapi | `[x]` | PASS |

## 3. Quick View Modal (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-10** | Buka & Sinkronisasi Size | Pilih ukuran `XL` di kartu produk, lalu klik foto produk / **Quick View** | Modal terbuka menampilkan foto, deskripsi, harga, dan ukuran `XL` sudah terpilih otomatis | `[x]` | PASS |
| **UAT-11** | Tambah dari Quick View | Ubah ukuran di modal lalu klik **Tambah ke Keranjang** | Produk masuk ke keranjang dengan ukuran baru, modal tertutup, dan muncul toast notifikasi | `[x]` | PASS |

## 4. Slide-over Keranjang Belanja (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-12** | Badge & Buka Drawer | Tambahkan 2 produk lalu klik ikon **Tas** di navbar | Angka badge menunjukkan jumlah item yang sesuai dan drawer terbuka dari kanan | `[x]` | PASS |
| **UAT-13** | Ubah Ukuran di Keranjang | Ganti ukuran produk menggunakan *dropdown* di dalam drawer | Ukuran berubah tanpa error (jika ada duplikat produk & ukuran yang sama, kuantitas digabung) | `[x]` | PASS |
| **UAT-14** | Ubah Kuantitas & Hapus | Klik tombol `+`, `−`, dan **Hapus** pada item di keranjang | Jumlah item & **Subtotal** terhitung ulang secara *real-time* | `[x]` | PASS |
| **UAT-15** | Tombol Checkout Nonaktif | Kosongkan seluruh isi keranjang | Tombol **Lanjut ke Checkout** otomatis nonaktif (*disabled*) | `[x]` | PASS |

## 5. Modal Checkout 2 Kolom & Order Success (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-16** | Validasi Form Penerima | Isi kode pos, lalu klik **Konfirmasi & Bayar** saat kolom wajib lain masih kosong | Browser menolak submit dan meminta pengisian kolom wajib. Kode pos harus 5 angka | `[x]` | PASS |
| **UAT-17** | Perhitungan Ongkir Dinamis | Isi kode pos 5 angka, lalu ganti pilihan kurir | Tarif kurir muncul, lalu **Ongkos Kirim** dan **Total Pembayaran** berubah sesuai pilihan. Tombol konfirmasi nonaktif sebelum ongkir tersedia | `[x]` | PASS |
| **UAT-18** | Sticky Ringkasan Pesanan | Pada layar desktop, tambahkan 4+ item berbeda lalu buka Checkout dan scroll form kiri | Panel **Ringkasan Pesanan** tetap diam dan tidak perlu di-scroll secara keseluruhan—**hanya daftar barangnya saja** yang dapat di-scroll | `[x]` | PASS |
| **UAT-19** | Halaman Order Success | Lengkapi seluruh form dan klik **Konfirmasi & Bayar** | Muncul nomor pesanan (`#VR-XXXXX`), kurir dan estimasi, penerima, metode bayar, rincian ukuran, status menunggu bayar/diproses, serta tautan ke admin | `[x]` | PASS |
| **UAT-20** | Reset Setelah Selesai | Klik tombol **Kembali Belanja** pada halaman sukses | Modal tertutup, form ter-reset, dan keranjang kosong (`0`) | `[x]` | PASS |

## 6. Dashboard Admin (`admin.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-21** | Navigasi Tab & Sidebar | Pindah antar tab `Ringkasan`, `Produk`, `Pesanan`, `Pengaturan` (dan toggle sidebar di mobile) | Konten tab berganti mulus, judul halaman berubah, dan sidebar mobile dapat dibuka/ditutup | `[x]` | PASS |
| **UAT-22** | KPI & Grafik Ringkasan | Buka tab `Ringkasan` | Menampilkan Total Pendapatan, Total Pesanan, Produk Aktif, Stok Menipis, grafik 7 hari, dan 4 pesanan terbaru | `[x]` | PASS |
| **UAT-23** | Tambah Produk Baru | Klik **+ Tambah Produk**, isi form lengkap, lalu klik **Simpan Produk** | Produk baru muncul di tabel produk, jumlah badge & KPI bertambah, dan muncul toast notifikasi | `[x]` | PASS |
| **UAT-24** | Edit & Hapus Produk | Klik **Edit** untuk mengubah harga/stok, lalu uji tombol **Hapus** | Perubahan tersimpan di tabel & KPI stok menipis ter-update; produk yang dihapus hilang dari daftar | `[x]` | PASS |
| **UAT-25** | Pencarian & Filter Produk | Cari nama produk, lalu filter kategori | Tabel terfilter sesuai kriteria | `[x]` | PASS |
| **UAT-26** | Kelola & Ubah Status Pesanan | Filter status pesanan, ubah dropdown status dari `Diproses` ke `Dikirim` | Warna badge status berubah otomatis dan jumlah pesanan perlu diproses di tab `Ringkasan` ikut berubah | `[x]` | PASS |
| **UAT-27** | Modal Detail Pesanan | Klik tombol **Detail** pada salah satu baris pesanan | Modal terbuka menampilkan data penerima, alamat, daftar item & ukuran, ongkir, serta total | `[x]` | PASS |
| **UAT-28** | Form Pengaturan Toko | Ubah nama toko dan tarif cadangan di tab `Pengaturan` lalu klik **Simpan Pengaturan** | Muncul toast, lalu nama toko dan tarif cadangan di halaman toko ikut berubah | `[x]` | PASS |
| **UAT-29** | Tautan Lihat Toko | Klik tombol **Lihat Toko** di bagian bawah sidebar | Membuka `index.html` di tab browser baru | `[x]` | PASS |

## 7. Integrasi API Ongkir Real-Time (Biteship)

*(Catatan: Pengujian ini dilakukan setelah endpoint backend `/api/cek-ongkir` dan API Key Biteship aktif di server/deployment.)*

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-30** | Keamanan API Key | Periksa *Inspect Element / Network Tab* di browser | `BITESHIP_API_KEY` tidak terekspos di kode `index.html` (disimpan di `.env` backend) | `[ ]` | Menunggu deployment backend |
| **UAT-31** | Cek Ongkir Real-Time | Kirim request `POST /api/cek-ongkir` dengan `destination_postal_code` valid (misal `40111`) | API mengembalikan daftar kurir (`JNE`, `J&T`, `SiCepat`, `AnterAja`) beserta harga & estimasi durasi | `[ ]` | Menunggu deployment backend |
| **UAT-32** | Validasi Kode Pos Kosong | Kirim request tanpa `destination_postal_code` | Backend merespons HTTP `400` dengan pesan *"Kode pos tujuan wajib diisi"* | `[ ]` | Menunggu deployment backend |

## 8. Pengujian Responsivitas

| ID | Perangkat / Lebar Layar | Aspek yang Diperiksa | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| **UAT-33** | Desktop (`≥ 1024px`) | Grid katalog 4 kolom, modal checkout 2 kolom dengan *sticky summary*, sidebar admin selalu tampil | `[x]` | PASS |
| **UAT-34** | Tablet (`768px`) | Grid katalog & tabel admin menyesuaikan rapi, tidak ada elemen terpotong (*overflow*) | `[x]` | PASS |
| **UAT-35** | Smartphone (`≤ 640px`) | Grid katalog 1 kolom, drawer keranjang, modal checkout, dan sidebar mobile admin nyaman digunakan | `[x]` | PASS |

## 9. Data Terhubung (Toko ↔ Admin)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-36** | Pesanan Masuk ke Admin | Buka admin di tab lain, lalu selesaikan checkout di toko | Pesanan muncul di admin tanpa refresh dan stok berkurang | `[x]` | PASS |
| **UAT-37** | Perubahan Produk Tampil di Toko | Ubah harga dan hapus produk di admin saat checkout terbuka | Katalog dan ringkasan ikut berubah, dan pengunjung diberi tahu | `[x]` | PASS |
| **UAT-38** | Stok Habis & Batas Jumlah | Tambah produk melebihi stok, lalu beli sampai stok 0 | Muncul *"Stok tersisa N"*; produk stok 0 bertanda *"Stok habis"* dan tidak bisa ditambahkan | `[x]` | PASS |
| **UAT-39** | Tarif Cadangan | Buat API gagal, kosong, atau tidak menjawab | Muncul *"Tarif perkiraan"* dan checkout tetap bisa selesai | `[x]` | PASS |
| **UAT-40** | Reset Data Demo | Klik **Reset data demo** di Pengaturan dan setujui | Produk, pesanan, dan pengaturan kembali ke awal | `[x]` | PASS |
| **UAT-41** | Data Bertahan | Ubah data di admin, lalu refresh halaman | Perubahan tetap ada | `[x]` | PASS |

## 10. Catatan Temuan / Revisi

* **UAT-34 sebelumnya gagal:** form newsletter melebar keluar layar di lebar 768px. Sudah diperbaiki dan diuji ulang.
* Skenario ongkir diuji dengan jawaban API tiruan. **UAT-30 sampai UAT-32** menunggu deployment dan API key Biteship. Validasi dan kerahasiaan key di endpoint sudah lulus test otomatis (`npm test`).
* Belum diuji di Safari, Firefox, atau perangkat ponsel fisik. Ukuran ponsel dan tablet diuji lewat emulasi.

## 11. Persetujuan Akhir (Sign-Off)

Dengan menandatangani dokumen ini, penguji menyatakan bahwa seluruh fungsi utama website **VÉRA Studio** (`index.html` & `admin.html`) telah diuji dan hasilnya sesuai dengan kesepakatan pada *Project Brief*.

* **Diserahkan oleh (Freelancer):** `[Nama Freelancer]` — Tanggal: `___ / ___ / 2026`
* **Disetujui oleh (Klien):** `[Nama Perwakilan VÉRA Studio]` — Tanggal: `___ / ___ / 2026`