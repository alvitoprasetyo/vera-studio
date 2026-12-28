# User Acceptance Testing (UAT) Checklist

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**File yang Diuji:** `index.html`, `katalog.html`, `admin.html`, `login.html`, `profil.html`, `pesanan.html`, `privasi.html`, & endpoint `/api/cek-ongkir`

**Perangkat / Browser:** `Chrome Desktop`

**Pengujian ulang:** 28 Desember 2026, Chromium lewat Playwright, server lokal tanpa API ongkir. Endpoint ongkir diuji di https://vera-studio-phi.vercel.app

> **Versi 3.0 (database Supabase):** *Uji ulang* berarti dijalankan lagi di versi ini. *Database tiruan* berarti tampilannya diuji tanpa menulis ke database sungguhan. Skenario yang menyimpan data dan belum diulang ditandai *Perlu diuji ulang*.

## Panduan Pengisian Status

* **PASS (`[x]`):** Fitur berjalan sesuai hasil yang diharapkan tanpa kendala.
* **FAIL (`[ ]`):** Ditemukan bug atau ketidaksesuaian (tuliskan detail di kolom Catatan).
* **Belum diuji (`[ ]`):** Tertulis *Siap diuji* atau *Perlu diuji ulang* di kolom Catatan.
* **N/A:** Tidak berlaku / dilewati.

## 1. Navigasi, Pencarian & Tampilan Umum (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-01** | Navigasi Sticky | Scroll halaman ke bawah menuju katalog & footer | Header tetap menempel (*sticky*) di bagian atas layar | `[x]` | PASS (uji ulang) |
| **UAT-02** | Toggle Pencarian | Klik ikon kaca pembesar di navbar, ketik "Mantel", lalu tekan Enter | Dari beranda, `katalog.html` terbuka dengan hasil sesuai kata kunci. Di katalog, produk tersaring saat mengetik | `[x]` | PASS (uji ulang) |
| **UAT-03** | Empty State Pencarian | Di katalog, ketik kata kunci acak yang tidak ada (misal: "Sepatu") | Muncul pesan *"Produk tidak ditemukan"* dan tombol **Reset Filter** berfungsi | `[x]` | PASS (uji ulang) |
| **UAT-04** | Hero Banner CTA | Klik tombol **Lihat Koleksi** pada hero banner | Halaman `katalog.html` terbuka | `[x]` | PASS (uji ulang) |
| **UAT-05** | Privasi dan Syarat | Klik **Privasi dan Syarat** di footer | Halaman `privasi.html` terbuka | `[x]` | PASS (uji ulang) |

## 2. Top Produk & Katalog (`index.html`, `katalog.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-06** | Filter Kategori | Klik filter `Pria`, `Wanita`, `Anak`, lalu gabungkan dengan `Outer`, `Atasan`, `Bawahan`, `Dress`, atau `Aksesori` | Jumlah produk dan tampilan grid berubah sesuai kategori yang dipilih | `[x]` | PASS (uji ulang) |
| **UAT-07** | Pengurutan Harga | Pilih **Harga Terendah** dan **Harga Tertinggi** pada dropdown sort | Urutan produk berubah otomatis sesuai harga | `[x]` | PASS (uji ulang) |
| **UAT-08** | Top Produk di Beranda | Buka `index.html`, lalu klik **Lihat Semua Produk** | Beranda hanya menampilkan 8 produk terlaris; tombol membuka katalog berisi semua produk | `[x]` | PASS (uji ulang) |
| **UAT-09** | Produk One Size | Buka produk `Aksesori` (Tote Bag / Kacamata), lalu pilih varian | Ukuran `One Size` langsung terpilih | `[x]` | PASS (uji ulang) |

## 3. Quick View Modal (`index.html`, `katalog.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-10** | Produk, Varian, Ukuran | Klik foto produk / **Pilih Varian**, lalu klik satu varian | Awalnya hanya varian yang tampil; ukuran milik varian itu muncul setelah varian diklik, dan yang habis dicoret | `[x]` | PASS (uji ulang) |
| **UAT-11** | Tambah dari Quick View | Pilih varian dan ukuran, lalu klik **Tambah ke Keranjang** | Tombol baru aktif setelah ukuran dipilih; produk masuk ke keranjang dengan varian dan ukuran itu, modal tertutup, dan muncul toast notifikasi | `[x]` | PASS (uji ulang) |

## 4. Slide-over Keranjang Belanja (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-12** | Badge & Buka Drawer | Tambahkan 2 produk lalu klik ikon **Tas** di navbar | Angka badge menunjukkan jumlah item yang sesuai dan drawer terbuka dari kanan | `[x]` | PASS (uji ulang) |
| **UAT-13** | Ubah Ukuran di Keranjang | Ganti varian dan ukuran menggunakan *dropdown* di dalam drawer | Pilihan berubah tanpa error (jika produk, varian, & ukuran yang sama sudah ada, kuantitas digabung) | `[x]` | PASS (uji ulang) |
| **UAT-14** | Ubah Kuantitas & Hapus | Klik tombol `+`, `−`, dan **Hapus** pada item di keranjang | Jumlah item & **Subtotal** terhitung ulang secara *real-time* | `[x]` | PASS (uji ulang) |
| **UAT-15** | Tombol Checkout Nonaktif | Kosongkan seluruh isi keranjang | Tombol **Lanjut ke Checkout** otomatis nonaktif (*disabled*) | `[x]` | PASS (uji ulang) |

## 5. Modal Checkout 2 Kolom & Order Success (`index.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-16** | Validasi Form Penerima | Isi kode pos, lalu klik **Konfirmasi & Bayar** saat kolom wajib lain masih kosong | Browser menolak submit dan meminta pengisian kolom wajib. Kode pos harus 5 angka | `[x]` | PASS (uji ulang) |
| **UAT-17** | Perhitungan Ongkir Dinamis | Isi kode pos 5 angka, lalu ganti pilihan kurir | Tarif kurir muncul, lalu **Ongkos Kirim** dan **Total Pembayaran** berubah sesuai pilihan. Tombol konfirmasi nonaktif sebelum ongkir tersedia | `[x]` | PASS (uji ulang) |
| **UAT-18** | Sticky Ringkasan Pesanan | Pada layar desktop, tambahkan 4+ item berbeda lalu buka Checkout dan scroll form kiri | Panel **Ringkasan Pesanan** tetap diam dan tidak perlu di-scroll secara keseluruhan—**hanya daftar barangnya saja** yang dapat di-scroll | `[x]` | PASS (uji ulang) |
| **UAT-19** | Halaman Order Success | Lengkapi seluruh form dan klik **Konfirmasi & Bayar** | Muncul nomor pesanan (`#VR-XXXXXXXX`), kurir dan estimasi, penerima, metode bayar, rincian ukuran, status menunggu bayar/diproses, serta tautan **Pantau pesanan ini** | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-20** | Reset Setelah Selesai | Klik tombol **Kembali Belanja** pada halaman sukses | Modal tertutup, form ter-reset, dan keranjang kosong (`0`) | `[x]` | PASS (uji ulang, database tiruan) |

## 6. Dashboard Admin (`admin.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-21** | Navigasi Tab & Sidebar | Pindah antar tab `Ringkasan`, `Produk`, `Stok`, `Pesanan`, `Voucher`, `Pengaturan` (dan toggle sidebar di mobile) | Konten tab berganti mulus, judul halaman berubah, dan sidebar mobile dapat dibuka/ditutup | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-22** | KPI & Grafik Ringkasan | Buka tab `Ringkasan` | Menampilkan Total Pendapatan, Total Pesanan, Produk Aktif (dengan jumlah menipis dan habis), Rata-rata Keranjang, grafik 7 hari, dan 4 pesanan terbaru | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-23** | Tambah Produk Baru | Klik **+ Tambah Produk**, isi form, upload foto, buka varian untuk mengisi ukuran dan stok, lalu klik **Simpan Produk** | Produk baru muncul di tabel produk, jumlah badge & KPI bertambah, dan muncul toast notifikasi | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-24** | Edit & Hapus Produk | Klik **Edit** untuk mengubah harga/stok, lalu uji tombol **Hapus** | Perubahan tersimpan di tabel & KPI stok menipis ter-update; produk yang dihapus hilang dari daftar | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-25** | Pencarian & Filter Produk | Cari nama produk, lalu filter kategori | Tabel terfilter sesuai kriteria | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-26** | Kelola & Ubah Status Pesanan | Filter status pesanan, ubah dropdown status dari `Diproses` ke `Dikirim`, lalu isi nomor resi | Warna badge status berubah otomatis dan jumlah pesanan perlu diproses di tab `Ringkasan` ikut berubah | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-27** | Modal Detail Pesanan | Klik tombol **Detail** pada salah satu baris pesanan | Modal terbuka menampilkan data penerima, alamat, daftar item & ukuran, ongkir, serta total | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-28** | Form Pengaturan Toko | Ubah nama toko dan tarif cadangan di tab `Pengaturan` lalu klik **Simpan Pengaturan** | Muncul toast, lalu nama toko dan tarif cadangan di halaman toko ikut berubah | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-29** | Tautan Lihat Toko | Klik tombol **Lihat Toko** di bagian bawah sidebar | Membuka `index.html` di tab browser baru | `[x]` | PASS (uji ulang, database tiruan) |

## 7. Integrasi API Ongkir Real-Time (Biteship)

*(Catatan: Bagian ini diuji di situs online karena endpoint hanya berjalan di Vercel.)*

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-30** | Keamanan API Key | Periksa *Inspect Element / Network Tab* di browser | `BITESHIP_API_KEY` tidak ada di HTML dan JavaScript yang dikirim ke browser (disimpan di environment variable Vercel) | `[x]` | PASS (situs online) |
| **UAT-31** | Cek Ongkir Real-Time | Kirim request `POST /api/cek-ongkir` dengan `destination_postal_code` valid (misal `40111`) | API mengembalikan daftar kurir (`JNE`, `J&T`, `SiCepat`, `AnterAja`) beserta harga & estimasi durasi | `[ ]` | FAIL 28 Desember 2026: situs online menjawab `502` dengan kode `40200000` (kuota atau saldo Biteship habis) |
| **UAT-32** | Validasi Kode Pos Kosong | Kirim request tanpa `destination_postal_code` | Backend merespons HTTP `400` dengan pesan *"Kode pos tujuan wajib diisi"* | `[x]` | PASS (situs online) |

## 8. Pengujian Responsivitas

| ID | Perangkat / Lebar Layar | Aspek yang Diperiksa | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| **UAT-33** | Desktop (`≥ 1024px`) | Grid katalog 4 kolom, modal checkout 2 kolom dengan *sticky summary*, sidebar admin selalu tampil | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-34** | Tablet (`768px`) | Grid katalog & tabel admin menyesuaikan rapi, tidak ada elemen terpotong (*overflow*) | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-35** | Smartphone (`≤ 640px`) | Grid katalog 2 kolom, drawer keranjang, modal checkout, dan sidebar mobile admin nyaman digunakan | `[x]` | PASS (uji ulang, database tiruan) |

## 9. Data Terhubung (Toko ↔ Admin)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-36** | Pesanan Masuk ke Admin | Buka admin di tab lain, lalu selesaikan checkout di toko | Pesanan muncul di admin tanpa refresh dan stok berkurang | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-37** | Perubahan Produk Tampil di Toko | Ubah harga dan hapus produk di admin saat checkout terbuka | Katalog dan ringkasan ikut berubah, dan pengunjung diberi tahu | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-38** | Stok Habis & Batas Jumlah | Tambah produk melebihi stok, lalu beli sampai stok 0 | Muncul *"Stok tersisa N"*; produk stok 0 bertanda *"Stok habis"* dan tidak bisa ditambahkan | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-39** | Tarif Cadangan | Buat API gagal, kosong, atau tidak menjawab | Muncul *"Tarif perkiraan"* dan checkout tetap bisa selesai | `[x]` | PASS (uji ulang) |
| **UAT-41** | Data Bertahan | Ubah data di admin, lalu refresh halaman | Perubahan tetap ada | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-60** | Stok per Ukuran | Buka tab `Stok`, ubah stok satu ukuran, lalu lihat toko | Stok tampil per produk, varian, dan ukuran; yang habis dicoret di toko | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-61** | Voucher Pembeli | Pakai `HUTRI81` saat checkout, lalu coba kode asing | Subtotal terpotong 17% dan tercatat di pesanan; kode asing menampilkan pesan | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-62** | Voucher Penjual | Buat voucher di tab `Voucher`, lalu nonaktifkan `HUTRI81` saat checkout terbuka | Voucher baru muncul di daftar; potongan `HUTRI81` langsung hilang di checkout | `[ ]` | Perlu diuji ulang di versi 3.0 |
| **UAT-63** | Ongkir per Wilayah | Isi kode pos `12190`, `40111`, `60226`, dan `99111` tanpa API | Tarif perkiraan berbeda untuk tiap wilayah | `[x]` | PASS (uji ulang) |

## 10. Login, Daftar & Lupa Password (`login.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-44** | Login Gagal | Coba password yang salah | Muncul *"Email atau password salah."* | `[ ]` | Siap diuji, akun sudah ada |
| **UAT-45** | Daftar Akun | Klik **Daftar**, isi form, lalu kirim | Masuk ke toko sebagai Buyer dan nama tampil di Profil | `[ ]` | Siap diuji, **Confirm email** sudah dimatikan |
| **UAT-49** | Admin Tanpa Izin | Buka `admin.html` sebagai tamu dan sebagai Buyer | Diarahkan ke `login.html` | `[x]` | PASS (database tiruan) |
| **UAT-51** | Keluar | Klik **Keluar** di admin dan di Profil, lalu tekan Back | Halaman meminta login lagi | `[ ]` | Siap diuji, akun sudah ada |

### Pantau Pesanan

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-64** | Lacak Tanpa Akun | Checkout, klik **Pantau pesanan ini**, isi WhatsApp dengan format berbeda, lalu nomor yang salah | Pesanan tampil tanpa alamat; nomor salah ditolak | `[x]` | PASS |
| **UAT-65** | Barang Terakhir | Tiga checkout serentak untuk stok 1 | Hanya satu yang berhasil dan stok menjadi 0 | `[x]` | PASS |
| **UAT-66** | Jaringan Putus saat Checkout | Putuskan jaringan, klik bayar, lalu coba lagi | Isi form tetap ada dan pesanan tidak ganda | `[x]` | PASS |
| **UAT-67** | Stok Tampil Langsung | Ubah stok di database saat katalog terbuka | Katalog berubah tanpa refresh | `[x]` | PASS |
| **UAT-68** | Resi Wajib | Ubah status ke `Dikirim` tanpa resi | Detail terbuka dan meminta resi; kurir instan langsung tersimpan | `[x]` | PASS (uji ulang, database tiruan) |
| **UAT-69** | Pesanan Saya | Buka `pesanan.html` sebagai Buyer, lalu admin mengisi resi | Status, waktu, dan resi berubah tanpa refresh | `[x]` | PASS (database tiruan) |
| **UAT-70** | Pesanan Orang Lain | Jalankan `supabase/tests/access.sql` | `semua lolos` | `[x]` | PASS |
| **UAT-71** | Alur Lengkap Antarperangkat | Buyer checkout di HP, admin mengisi resi di laptop | Kedua perangkat menampilkan data yang sama | `[ ]` | Siap diuji, akun sudah ada |
| **UAT-72** | Pilihan Bahasa | Klik `EN`, lalu buka semua halaman, checkout, dan ubah status pesanan di admin | Teks berbahasa Inggris, pilihan diingat, dan status tersimpan tetap dalam bahasa Indonesia | `[x]` | PASS (database tiruan) |

## 11. Catatan Temuan / Revisi

* **UAT-34 sebelumnya gagal** karena form newsletter melebar keluar layar di lebar 768px. Form itu sudah dihapus.
* **UAT-31** gagal karena Biteship menjawab kode `40200000`. Periksa kuota dan saldo di dashboard Biteship, lalu uji lagi. Sementara itu checkout memakai tarif perkiraan (**UAT-39**).
* Nomor UAT yang tidak ada berasal dari skenario yang sudah dihapus.
* Belum diuji di Safari, Firefox, atau perangkat ponsel fisik. Ukuran ponsel dan tablet diuji lewat emulasi.

## 12. Persetujuan Akhir (Sign-Off)

Dengan menandatangani dokumen ini, penguji menyatakan bahwa fungsi website **VÉRA Studio** yang berstatus PASS telah diuji dan hasilnya sesuai dengan kesepakatan pada *Project Brief*.

* **Diserahkan oleh (Freelancer):** `[Nama Freelancer]` — Tanggal: `___ / ___ / 2026`
* **Disetujui oleh (Klien):** `[Nama Perwakilan VÉRA Studio]` — Tanggal: `___ / ___ / 2026`