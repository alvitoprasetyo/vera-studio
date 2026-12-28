# VÉRA Studio

Demo toko fashion dan panel admin yang saling terhubung: checkout di toko, dan pesanannya langsung muncul di admin tanpa refresh. Dibuat dengan HTML, Tailwind CSS (CDN), dan JavaScript biasa, tanpa build dan tanpa dependency npm.

![Halaman toko VÉRA Studio](docs/images/toko.png)

| Admin | Login |
| :---: | :---: |
| ![Panel admin](docs/images/admin.png) | ![Halaman login](docs/images/login.png) |

## Fitur

- **Toko:** top produk di beranda dan 50 produk di halaman katalog dengan pencarian dan filter. Pembeli membuka produk, memilih varian, lalu size, dan lanjut ke keranjang dan checkout.
- **Admin:** ringkasan penjualan, pengelolaan produk bertingkat (produk, varian, size) dengan upload foto, stok per size, pesanan, voucher, serta pengaturan toko.
- **Data terhubung:** perubahan di satu tab langsung tampil di tab lain, termasuk stok dan harga.
- **Voucher:** penjual membuat dan mengatur kode di admin, pembeli memakainya saat checkout. Contoh yang aktif: `HUTRI81` (diskon 17%).
- **Ongkir:** endpoint serverless ke API Biteship. Jika API gagal, tarif dihitung dari wilayah kode pos dan berat.
- **Akun demo:** masuk, daftar, dan lupa password dengan kotak masuk simulasi.

## Mencoba

Klik dua kali `index.html`. Untuk membuka admin, klik **Buka admin** dan pakai akun Admin dari contekan di halaman login.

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
js/              Data bersama, perilaku toko, akun, dan modal
api/             Endpoint ongkir (Vercel Function)
test/            Test otomatis
docs/            Dokumentasi
```

## Batasan

Ini demo portfolio. Data hanya tersimpan di browser pengunjung, sedangkan pembayaran, email, dan login adalah simulasi, bukan pengamanan sungguhan.

## Dokumentasi

- [Dokumentasi teknis](docs/teknis.md)
- [Project brief](docs/project_brief.md)
- [Checklist pengujian (UAT)](docs/uat_check.md)
