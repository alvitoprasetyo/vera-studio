# Dokumentasi Teknis & Panduan Pengelolaan

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Tipe Aplikasi:** Demo portfolio: Storefront (`index.html` dan `katalog.html`), Admin Dashboard (`admin.html`), Login Demo (`login.html`), Profil (`profil.html`), & Serverless API Route (`/api/cek-ongkir`)

**Versi:** `2.2.0`

## 1. Gambaran Umum & Arsitektur

Toko dan admin berbagi data yang tersimpan di browser pengunjung. Pesanan dari toko langsung muncul di admin, dan perubahan di admin langsung tampil di toko. Setiap pengunjung punya data demo sendiri.

```text
[index.html & katalog.html (Toko)] <---> [js/store.js + localStorage] <---> [admin.html (Admin)]
         |
         +--- POST /api/cek-ongkir (kode pos, berat, nilai) ---> [Vercel Function] ---> [API Biteship]
                                                                  API key hanya di sini
```

Jika API ongkir gagal, toko menghitung tarif perkiraan (`estimateShipping` di `js/store.js`): tarif per kg dari Pengaturan admin, dikali faktor wilayah dari angka pertama kode pos, dengan asal Jakarta. Instan hanya untuk Jabodetabek.

## 2. Stack Teknologi

| Komponen | Teknologi / Library | Sumber |
| :--- | :--- | :--- |
| **Struktur** | HTML5 Semantik | Native |
| **Styling & Layout** | Tailwind CSS v3 | CDN (`https://cdn.tailwindcss.com`) |
| **Tipografi** | Google Fonts (`Playfair Display` & `Inter`) | Google Fonts CDN |
| **Ikon** | Inline SVG | Native (tanpa dependensi eksternal) |
| **Interaktivitas** | Vanilla JavaScript (ES6+, IIFE) | Native |
| **Penyimpanan** | `localStorage` dengan event `storage` antartab | Native |
| **API Ongkir** | Biteship API (`v1/rates/couriers`) | Vercel Function (Node.js) |
| **Pengujian** | `node --test` | Native Node.js |
| **Gambar Produk** | Unsplash High-Resolution Images + `placehold.co` fallback | External CDN |

## 3. Struktur File Proyek

* `index.html` — Beranda: hero, 8 produk terlaris yang masih ada stoknya, dan tautan ke katalog.
* `katalog.html` — Semua produk dengan pencarian (`?q=`), filter, dan pengurutan.
* `js/toko.js` — Perilaku kedua halaman itu, termasuk HTML Quick View, keranjang, checkout, dan halaman sukses.
* `admin.html` — Admin: ringkasan, produk, stok per size, pesanan, voucher, dan pengaturan.
* `login.html` — Masuk, daftar, lupa password, kotak masuk demo, dan contekan akun demo.
* `profil.html` — Nama, email, jenis akun, dan alamat akun yang sedang masuk, serta tombol keluar.
* `js/auth.js` — Akun demo, pendaftaran, dan sesi per tab. Dipakai semua halaman.
* `js/store.js` — Data awal, penyimpanan, dan aturan stok, voucher, ongkir perkiraan, pesanan, serta ringkasan. Dipakai toko dan admin.
* `js/dialog.js` — Perilaku modal: Escape, fokus keyboard, dan mengunci halaman di belakangnya.
* `api/cek-ongkir.js` — Endpoint yang memanggil Biteship.
* `test/` — Test otomatis untuk `js/store.js`, `js/auth.js`, dan endpoint.
* `docs/` — Dokumen ini, `project_brief.md` (brief awal), `uat_check.md` (checklist pengujian), serta gambar untuk `README.md`.

## 4. Manajemen Data

Data toko ada di satu kunci `localStorage`, `vera-demo-v2` (data versi lama `vera-demo-v1` tidak dipakai lagi):

* `products` — `{ id, name, gender, category, price, weight, image, desc, variants }`. Produk tersusun 3 layer: produk, varian, lalu size. `variants` berisi `{ color, sizes: [{ size, stock }] }`, jadi stok dihitung per size di tiap varian. Data lama yang masih datar dikonversi saat dibaca. `image` berisi URL (data awal) atau foto upload sebagai data URL JPEG.
* `vouchers` — `{ code, percent, minSpend, active }`. Diskon memotong subtotal, bukan ongkir.
* `orders` — Data penerima, kurir, ongkir, voucher dan potongannya, pembayaran, status, dan salinan nama serta harga item saat dibeli.
* `settings` — Nama toko, WhatsApp, email, dan tarif ongkir cadangan.

Halaman tidak menulis ke `localStorage` secara langsung, tetapi lewat fungsi di `js/store.js`: `saveProduct`, `deleteProduct`, `setStock`, `saveVoucher`, `deleteVoucher`, `setOrderStatus`, `saveSettings`, `placeOrder`, dan `reset`. Isi keranjang disimpan per tab di `sessionStorage` (kunci `vera-cart-v2`), jadi bertahan saat refresh dan pindah halaman.

Aturan utama:

* Pesanan ditahan jika harga, stok, atau varian berubah sejak barang masuk keranjang, atau jika potongan voucher tidak lagi sama.
* Transfer dan e-wallet mulai dari `Menunggu Bayar`; COD langsung `Diproses`.
* Pendapatan tidak menghitung pesanan `Menunggu Bayar`.

### Akun & Sesi Demo

Toko langsung terbuka tanpa login. Pojok kanan atas toko menampilkan **Masuk**, atau **Profil** (menuju `profil.html`) jika tab itu sudah masuk. Admin mengarah ke `login.html` jika tab itu belum masuk sebagai Admin, begitu juga `profil.html` jika belum masuk sama sekali.

* **Akun demo:** Ada di `DEMO_ACCOUNTS` pada `js/auth.js` dan tampil sebagai contekan. Password-nya tidak bisa diganti lewat halaman.
* **Akun pendaftar:** Selalu Buyer, disimpan di `localStorage` (kunci `vera-accounts-v1`) dengan password di-hash memakai PBKDF2 dan salt. **Reset data demo** tidak menghapusnya; hapus data browser untuk membersihkannya.
* **Alamat:** Satu alamat per akun, termasuk akun demo, disimpan sebagai teks biasa di `localStorage` (kunci `vera-addresses-v1`). Form checkout yang masih kosong terisi otomatis dari sini. **Reset data demo** tidak menghapusnya.
* **Lupa password:** Link reset muncul di "kotak masuk demo" pada halaman, bukan di email sungguhan. Link berlaku 15 menit dan sekali pakai; link baru membatalkan yang lama. Token disimpan bersama akunnya di browser.
* **Sesi:** Peran, nama, dan email disimpan di `sessionStorage` (kunci `vera-session`), jadi berlaku per tab dan bertahan saat refresh. Membuka `login.html`, termasuk lewat **Keluar**, mengakhiri sesi di tab itu saja.
* **Tujuan:** `admin.html#orders` tetap berakhir di tab Pesanan. Tujuan lain diabaikan.
* **Khusus `file://`:** Peran admin dikirim lewat `?peran=admin` karena sebagian browser bisa memisahkan penyimpanan tiap file. Parameter ini diabaikan di `http://` dan `https://`.
* **Penyimpanan diblokir:** Admin langsung terbuka supaya tidak terjadi redirect berulang. Akun demo tetap bisa dipakai, tetapi pendaftaran tidak.

Pendaftaran dan login akun pendaftar butuh `https://`, `localhost`, atau `file://`, karena browser hanya menyediakan fungsi hash di sana.

## 5. Cara Menjalankan & Mengelola Proyek

### A. Menjalankan Secara Lokal
Klik dua kali `index.html`, `katalog.html`, `login.html`, atau `admin.html`. Sinkronisasi antartab paling andal lewat server lokal, misalnya *Live Server* di VS Code. Di keduanya checkout memakai tarif cadangan karena endpoint ongkir hanya berjalan di Vercel.

Test otomatis (diuji dengan Node.js 26):

```powershell
npm test
```

### B. Mengelola Produk
Ubah produk di tab **Produk** pada `admin.html`. Klik varian di form produk untuk mengatur size dan stoknya; stok juga bisa diubah cepat di tab **Stok**, dan kode promo di tab **Voucher**. Perubahan langsung tampil di toko pada browser yang sama.

Foto produk di-upload dari perangkat, dikecilkan ke maksimal 800 px, dan disimpan di `localStorage`. Kapasitasnya terbatas (sekitar 5 MB per browser, kira-kira puluhan foto); jika penuh, produk tidak disimpan dan admin diberi tahu.

Untuk mengubah data awal bagi semua pengunjung, edit `SEED_PRODUCTS` di `js/store.js`, lalu klik **Reset data demo** di Pengaturan.

### C. Mengaktifkan API Ongkir
Isi environment variable `BITESHIP_API_KEY` dan `ORIGIN_POSTAL_CODE` di pengaturan proyek Vercel, lalu deploy ulang. Untuk demo, pakai key **sandbox** (Mode Testing di dashboard Biteship): tarifnya asli dan tidak memakai kuota bulanan.

Jika toko tetap menampilkan "Tarif perkiraan", buka jawaban `/api/cek-ongkir` di tab Network. `503` berarti environment variable belum lengkap. `502` berarti permintaan ke Biteship gagal; jika ada, `code` berisi [kode error Biteship](https://biteship.com/id/docs/api/rates/error):

* `40000001` — API key salah.
* `40001001` — kode pos tidak dikenal, termasuk `ORIGIN_POSTAL_CODE`.
* `40001070` — ada kurir di `COURIERS` yang belum diaktifkan di dashboard.
* `42200000` atau `40200000` — kuota bulanan atau saldo habis.

### D. Mengubah Warna & Font Brand
Ubah konfigurasi pada blok `tailwind.config` di dalam tag `<head>` pada `index.html`, `katalog.html`, `admin.html`, `login.html`, dan `profil.html` untuk mengganti kode warna (`vera.bg`, `vera.ink`, `vera.muted`, `vera.line`, `vera.stone`) maupun font.

## 6. Keterbatasan & Catatan Keamanan

* **Data hanya di satu browser:** Pesanan tidak berpindah antarperangkat dan hilang jika data browser dihapus.
* **Login ini simulasi, bukan pengamanan:** Semua pemeriksaan terjadi di browser, password akun demo terlihat di kode, dan link reset muncul di layar sehingga tidak membuktikan pemilik email. Aman untuk demo karena setiap pengunjung hanya melihat datanya sendiri. Jangan dipakai untuk toko sungguhan.
* **Simulasi:** Pembayaran, newsletter, email reset password, serta notifikasi email dan WhatsApp tidak benar-benar dikirim.
* **API key hanya di server:** Jangan menaruh `BITESHIP_API_KEY` di file HTML atau file yang di-commit.
* **Endpoint ongkir publik:** Tidak ada pembatasan jumlah permintaan. Pakai saldo Biteship kecil tanpa isi ulang otomatis.
* **Koneksi internet diperlukan** untuk Tailwind CDN, Google Fonts, dan gambar Unsplash.

## 7. Rencana Pengembangan Lanjutan (Roadmap)

1. **Database bersama** (misalnya Supabase) agar data sama di semua perangkat.
2. **Login sungguhan di server** sebelum data dibagikan antarpengguna.
3. **Payment gateway** seperti Midtrans atau Xendit.
4. **Build Tailwind produksi** untuk menggantikan CDN.
