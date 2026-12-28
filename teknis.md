# Dokumentasi Teknis & Panduan Pengelolaan (README)

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Tipe Aplikasi:** Demo portfolio: Storefront (`index.html`), Admin Dashboard (`admin.html`), & Serverless API Route (`/api/cek-ongkir`)

**Versi:** `2.1.0`

## 1. Gambaran Umum & Arsitektur

Toko dan admin berbagi data yang tersimpan di browser pengunjung. Pesanan dari toko langsung muncul di admin, dan perubahan di admin langsung tampil di toko. Setiap pengunjung punya data demo sendiri.

```text
[index.html (Toko)] <---> [store.js + localStorage] <---> [admin.html (Admin)]
         |
         +--- POST /api/cek-ongkir (kode pos, berat, nilai) ---> [Vercel Function] ---> [API Biteship]
                                                                  API key hanya di sini
```

Jika API ongkir gagal, toko memakai tarif cadangan dari Pengaturan admin.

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

* `index.html` — Toko: katalog, Quick View, keranjang, checkout, dan halaman sukses.
* `admin.html` — Admin: ringkasan, produk, pesanan, dan pengaturan.
* `store.js` — Data awal, penyimpanan, dan aturan stok, pesanan, serta ringkasan. Dipakai kedua halaman.
* `dialog.js` — Perilaku modal: Escape, fokus keyboard, dan mengunci halaman di belakangnya.
* `api/cek-ongkir.js` — Endpoint yang memanggil Biteship.
* `test/` — Test otomatis untuk `store.js` dan endpoint.
* `project_brief.md`, `uat_check.md`, `panduan_api_ongkir.md` — Brief awal, checklist pengujian, dan panduan ongkir.

## 4. Manajemen Data

Semua data ada di satu kunci `localStorage`, `vera-demo-v1`:

* `products` — `{ id, name, category, price, stock, weight, sizes, image, desc }`. Stok dihitung per produk, bukan per ukuran.
* `orders` — Data penerima, kurir, ongkir, pembayaran, status, dan salinan nama serta harga item saat dibeli.
* `settings` — Nama toko, WhatsApp, email, dan tarif ongkir cadangan.

Halaman tidak menulis ke `localStorage` secara langsung, tetapi lewat fungsi di `store.js`: `saveProduct`, `deleteProduct`, `setOrderStatus`, `saveSettings`, `placeOrder`, dan `reset`. Isi keranjang hanya ada di memori halaman toko dan hilang saat refresh.

Aturan utama:

* Pesanan ditahan jika harga, stok, atau ukuran berubah sejak barang masuk keranjang.
* Transfer dan e-wallet mulai dari `Menunggu Bayar`; COD langsung `Diproses`.
* Pendapatan tidak menghitung pesanan `Menunggu Bayar`.

## 5. Cara Menjalankan & Mengelola Proyek

### A. Menjalankan Secara Lokal
Klik dua kali `index.html` atau `admin.html`. Sinkronisasi antartab paling andal lewat server lokal, misalnya *Live Server* di VS Code. Di keduanya checkout memakai tarif cadangan karena endpoint ongkir hanya berjalan di Vercel.

Test otomatis (diuji dengan Node.js 26):

```powershell
npm test
```

### B. Mengelola Produk
Ubah produk di tab **Produk** pada `admin.html`. Perubahan langsung tampil di toko pada browser yang sama. Untuk mengubah data awal bagi semua pengunjung, edit `SEED_PRODUCTS` di `store.js`, lalu klik **Reset data demo** di Pengaturan.

### C. Mengaktifkan API Ongkir
Ikuti `panduan_api_ongkir.md`. Environment variable yang dibutuhkan adalah `BITESHIP_API_KEY` dan `ORIGIN_POSTAL_CODE`.

### D. Mengubah Warna & Font Brand
Ubah konfigurasi pada blok `tailwind.config` di dalam tag `<head>` pada `index.html` dan `admin.html` untuk mengganti kode warna (`vera.bg`, `vera.ink`, `vera.muted`, `vera.line`, `vera.stone`) maupun font.

## 6. Keterbatasan & Catatan Keamanan

* **Data hanya di satu browser:** Pesanan tidak berpindah antarperangkat dan hilang jika data browser dihapus.
* **Admin tanpa login:** Aman untuk demo karena setiap pengunjung hanya melihat datanya sendiri. Jangan dipakai untuk toko sungguhan.
* **Simulasi:** Pembayaran, newsletter, serta notifikasi email dan WhatsApp tidak benar-benar dikirim.
* **API key hanya di server:** Jangan menaruh `BITESHIP_API_KEY` di file HTML atau file yang di-commit.
* **Endpoint ongkir publik:** Tidak ada pembatasan jumlah permintaan. Pakai saldo Biteship kecil tanpa isi ulang otomatis.
* **Koneksi internet diperlukan** untuk Tailwind CDN, Google Fonts, dan gambar Unsplash.

## 7. Rencana Pengembangan Lanjutan (Roadmap)

1. **Database bersama** (misalnya Supabase) agar data sama di semua perangkat.
2. **Login admin** sebelum data dibagikan antarpengguna.
3. **Payment gateway** seperti Midtrans atau Xendit.
4. **Build Tailwind produksi** untuk menggantikan CDN.
