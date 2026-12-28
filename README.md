# VÉRA Studio

Demo toko fashion dan panel admin yang berbagi satu database: pesanan dari toko langsung muncul di admin, dan pembeli bisa memantau statusnya dari perangkat mana pun. Dibuat dengan HTML, Tailwind CSS, JavaScript biasa, dan Supabase, tanpa dependency npm. CSS-nya sudah jadi di `css/vera.css`; setelah mengubah kelas Tailwind, jalankan `npm run css`.

**[Buka demo](https://vera-studio-phi.vercel.app)**

![Halaman toko VÉRA Studio](docs/images/toko.png)

| Admin | Login |
| :---: | :---: |
| ![Panel admin](docs/images/admin.png) | ![Halaman login](docs/images/login.png) |

## Fitur

- **Toko:** top produk di beranda dan 50 produk di halaman katalog dengan pencarian dan filter. Pembeli membuka produk, memilih varian, lalu ukuran, dan lanjut ke keranjang dan checkout.
- **Admin:** ringkasan penjualan, pengelolaan produk bertingkat (produk, varian, ukuran) dengan upload foto, stok per ukuran, pesanan dengan pencarian dan nomor resi, voucher, serta pengaturan toko.
- **Pantau pesanan:** pembeli melihat tahapan, waktu, dan resi di halaman Pesanan Saya, atau melacak tanpa akun dengan nomor pesanan dan WhatsApp.
- **Data terhubung:** produk, stok, harga, dan pesanan sama di semua perangkat, dan perubahannya tampil tanpa refresh.
- **Checkout aman dari rebutan stok:** harga, stok, dan voucher diperiksa ulang di database, jadi barang terakhir hanya terjual sekali.
- **Voucher:** penjual membuat dan mengatur kode di admin, pembeli memakainya saat checkout. Contoh yang aktif: `HUTRI81` (diskon 17%).
- **Ongkir:** endpoint serverless ke API Biteship. Jika API gagal, tarif dihitung dari wilayah kode pos dan berat.
- **Dua bahasa:** tombol ID | EN di semua halaman, termasuk admin. Pilihannya diingat di browser.
- **Akun:** daftar dan masuk dengan Supabase Auth. Pembeli hanya bisa membaca pesanannya sendiri.

## Mencoba

Buka [demo online](https://vera-studio-phi.vercel.app), atau jalankan lewat server lokal, misalnya *Live Server* di VS Code, lalu buka `index.html`. Belanja bisa tanpa akun. Untuk panel admin dan akun pembeli, pakai akun contoh yang tertulis di halaman login.

Test otomatis:

```powershell
npm test
```

## Struktur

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

## Batasan

Ini demo portfolio: tidak ada pembayaran, pengiriman barang, atau email sungguhan. Data yang diisi tersimpan di server, jadi pakai data contoh. Ongkir masih dikirim dari browser dan harus dihitung di server sebelum toko ini menerima pembayaran sungguhan.

## Dokumentasi

- [Dokumentasi teknis](docs/teknis.md)
- [Project brief](docs/project_brief.md)
- [Checklist pengujian (UAT)](docs/uat_check.md)
