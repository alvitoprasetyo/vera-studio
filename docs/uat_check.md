# User Acceptance Testing (UAT) Checklist

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**File yang Diuji:** `index.html`, `admin.html`, `login.html`, & endpoint `/api/cek-ongkir`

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
| **UAT-02** | Toggle Pencarian | Klik ikon kaca pembesar di navbar, ketik "Mantel", lalu tekan Enter | Dari beranda, `katalog.html` terbuka dengan hasil sesuai kata kunci. Di katalog, produk tersaring saat mengetik | `[x]` | PASS |
| **UAT-03** | Empty State Pencarian | Di katalog, ketik kata kunci acak yang tidak ada (misal: "Sepatu") | Muncul pesan *"Produk tidak ditemukan"* dan tombol **Reset Filter** berfungsi | `[x]` | PASS |
| **UAT-04** | Hero Banner CTA | Klik tombol **Lihat Koleksi** pada hero banner | Halaman `katalog.html` terbuka | `[x]` | PASS |
| **UAT-05** | Form Newsletter | Masukkan email valid di footer dan klik **Daftar** | Muncul notifikasi toast konfirmasi pendaftaran dan kolom email kembali kosong | `[x]` | PASS |

## 2. Top Produk & Katalog (`index.html`, `katalog.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-06** | Filter Kategori | Klik filter `Male`, `Female`, `Kids`, lalu gabungkan dengan `Outer`, `Atasan`, `Bawahan`, `Dress`, atau `Aksesori` | Jumlah produk dan tampilan grid berubah sesuai kategori yang dipilih | `[x]` | PASS |
| **UAT-07** | Pengurutan Harga | Pilih **Harga Terendah** dan **Harga Tertinggi** pada dropdown sort | Urutan produk berubah otomatis sesuai harga | `[x]` | PASS |
| **UAT-08** | Top Produk di Beranda | Buka `index.html`, lalu klik **See more products** | Beranda hanya menampilkan 8 produk terlaris; tombol membuka katalog berisi semua produk | `[x]` | PASS |
| **UAT-09** | Produk One Size | Buka produk `Aksesori` (Tote Bag / Kacamata), lalu pilih varian | Size `One Size` langsung terpilih | `[x]` | PASS |

## 3. Quick View Modal (`index.html`, `katalog.html`)

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-10** | Produk, Varian, Size | Klik foto produk / **Pilih Varian**, lalu klik satu varian | Awalnya hanya varian yang tampil; size milik varian itu muncul setelah varian diklik, dan yang habis dicoret | `[x]` | PASS |
| **UAT-11** | Tambah dari Quick View | Pilih varian dan size, lalu klik **Tambah ke Keranjang** | Tombol baru aktif setelah size dipilih; produk masuk ke keranjang dengan varian dan size itu, modal tertutup, dan muncul toast notifikasi | `[x]` | PASS |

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
| **UAT-23** | Tambah Produk Baru | Klik **+ Tambah Produk**, isi form, upload foto, buka varian untuk mengisi size dan stok, lalu klik **Simpan Produk** | Produk baru muncul di tabel produk, jumlah badge & KPI bertambah, dan muncul toast notifikasi | `[x]` | PASS |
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
| **UAT-31** | Cek Ongkir Real-Time | Kirim request `POST /api/cek-ongkir` dengan `destination_postal_code` valid (misal `40111`) | API mengembalikan daftar kurir (`JNE`, `J&T`, `SiCepat`, `AnterAja`) beserta harga & estimasi durasi | `[ ]` | FAIL 28 Desember 2026: situs online menjawab `502`, Biteship menolak permintaan |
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

| **UAT-60** | Stok per Size | Buka tab `Stok`, ubah stok satu size, lalu lihat toko | Stok tampil per produk, varian, dan size; yang habis dicoret di toko | `[x]` | PASS |
| **UAT-61** | Voucher Pembeli | Pakai `HUTRI81` saat checkout, lalu coba kode asing | Subtotal terpotong 17% dan tercatat di pesanan; kode asing menampilkan pesan | `[x]` | PASS |
| **UAT-62** | Voucher Penjual | Buat voucher di tab `Voucher`, lalu nonaktifkan `HUTRI81` saat checkout terbuka | Voucher baru muncul di daftar; potongan `HUTRI81` langsung hilang di checkout | `[x]` | PASS |
| **UAT-63** | Ongkir per Wilayah | Isi kode pos `12190`, `40111`, `60226`, dan `99111` tanpa API | Tarif perkiraan berbeda untuk tiap wilayah | `[x]` | PASS |

## 10. Login, Daftar & Lupa Password (`login.html`)

*(Diuji 28 Desember 2026 di Chromium lewat Playwright. Pemblokiran penyimpanan disimulasikan.)*

| ID | Fitur / Skenario | Langkah Pengujian | Hasil yang Diharapkan | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-42** | Login dari Contekan | Klik **Pakai** pada akun Admin, lalu **Masuk**. Ulangi untuk Buyer | Form terisi otomatis; Admin masuk ke admin, Buyer masuk ke toko | `[x]` | PASS |
| **UAT-43** | Contekan Melayang | Buka `login.html` di desktop dan ponsel | Terbuka di desktop, tertutup di layar kecil, dan bisa dibuka atau ditutup | `[x]` | PASS |
| **UAT-44** | Login Gagal | Kosongkan form, lalu coba password yang salah | Kolom kosong ditolak; password salah menampilkan *"Email atau password salah."* | `[x]` | PASS |
| **UAT-45** | Daftar Akun | Klik **Daftar**, isi form, lalu kirim | Masuk ke toko sebagai Buyer, nama tampil di halaman Profil, dan password tidak tersimpan sebagai teks asli | `[x]` | PASS |
| **UAT-46** | Validasi Pendaftaran | Pakai password di bawah 8 karakter, lalu email yang sudah terdaftar | Pendaftaran ditolak; email ganda menampilkan pesan | `[x]` | PASS |
| **UAT-47** | Lupa Password | Minta link dengan email akun pendaftar, klik **Buat password baru** di kotak masuk demo, lalu coba password lama dan baru | Kotak masuk demo muncul; password lama ditolak dan password baru diterima | `[x]` | PASS |
| **UAT-48** | Lupa Password: Akun Demo & Email Asing | Minta link dengan email akun demo dan email yang tidak terdaftar | Akun demo ditolak dengan pesan; email asing mendapat pesan yang sama dengan email terdaftar, tetapi tidak ada link | `[x]` | PASS |
| **UAT-49** | Akses Langsung Tanpa Login | Buka `index.html`, `admin.html`, dan `admin.html?peran=admin` di tab baru | Toko langsung terbuka; admin diarahkan ke `login.html` | `[x]` | PASS |
| **UAT-50** | Tujuan Pesanan | Selesaikan checkout, klik **Lihat pesanan ini di admin**, lalu masuk sebagai Admin | Admin terbuka di tab `Pesanan`; `login.html#https://example.com` tetap menuju `admin.html` | `[x]` | PASS |
| **UAT-51** | Keluar | Klik **Keluar** di admin dan di halaman Profil, lalu buka `admin.html` atau tekan Back | Kembali ke `login.html`, admin meminta login lagi, dan toko menampilkan **Masuk** lagi | `[x]` | PASS |
| **UAT-52** | Dua Tab Bersamaan | Masuk sebagai Buyer dan Admin di dua tab, checkout, lalu keluar di tab admin lain | Pesanan muncul di admin tanpa refresh, dan sesi tab lain tidak berubah | `[x]` | PASS |
| **UAT-53** | Refresh | Refresh toko, admin, dan `admin.html#orders` setelah login | Sesi bertahan; `#orders` tetap di tab `Pesanan` | `[x]` | PASS |
| **UAT-54** | Data Demo Tidak Terpengaruh | Bandingkan `vera-demo-v1` sebelum dan sesudah login, daftar, dan keluar, lalu klik **Reset data demo** | Data tidak berubah karena login; setelah reset, akun pendaftar dan sesi Admin tetap ada | `[x]` | PASS |
| **UAT-55** | Penyimpanan Diblokir | Blokir penyimpanan browser, lalu buka admin, login, dan daftar | Admin terbuka tanpa redirect berulang, akun demo bisa dipakai, dan pendaftaran menampilkan pesan | `[x]` | PASS |
| **UAT-56** | Klik Dua Kali (`file://`) | Buka halaman lewat `file://`, lalu masuk, refresh, keluar, dan daftar | Alurnya sama seperti di server lokal | `[x]` | PASS |
| **UAT-57** | Responsif | Buka semua form, kotak masuk demo, dan toko di lebar 375, 768, dan 1280 px, dengan nama akun yang panjang | Tidak ada yang melebar keluar layar; nama panjang dipotong rapi | `[x]` | PASS |
| **UAT-58** | Link Reset Tidak Berlaku | Buka link yang sudah dipakai, sudah kedaluwarsa, dan yang sudah diganti link baru | Muncul pesan bahwa link tidak berlaku dan form untuk meminta link baru | `[x]` | PASS |
| **UAT-59** | Tutup Kotak Masuk Demo | Minta link reset di lebar 375 px, lalu klik **Tutup** | Kotak masuk tertutup dan form bisa dipakai lagi untuk meminta link | `[x]` | PASS |

## 11. Catatan Temuan / Revisi

* **UAT-34 sebelumnya gagal:** form newsletter melebar keluar layar di lebar 768px. Sudah diperbaiki dan diuji ulang.
* Skenario ongkir diuji dengan jawaban API tiruan. **UAT-31** gagal di situs online karena Biteship menolak permintaan; **UAT-30** dan **UAT-32** belum diuji di sana. Validasi dan kerahasiaan key di endpoint sudah lulus test otomatis (`npm test`).
* Belum diuji di Safari, Firefox, atau perangkat ponsel fisik. Ukuran ponsel dan tablet diuji lewat emulasi.

## 12. Persetujuan Akhir (Sign-Off)

Dengan menandatangani dokumen ini, penguji menyatakan bahwa seluruh fungsi utama website **VÉRA Studio** (`index.html` & `admin.html`) telah diuji dan hasilnya sesuai dengan kesepakatan pada *Project Brief*.

* **Diserahkan oleh (Freelancer):** `[Nama Freelancer]` — Tanggal: `___ / ___ / 2026`
* **Disetujui oleh (Klien):** `[Nama Perwakilan VÉRA Studio]` — Tanggal: `___ / ___ / 2026`