# VÉRA Studio

Demo toko fashion dan panel admin yang saling terhubung: checkout di toko, dan pesanannya langsung muncul di admin tanpa refresh. Dibuat dengan HTML, Tailwind CSS (CDN), dan JavaScript biasa, tanpa build dan tanpa dependency npm.

![Halaman toko VÉRA Studio](docs/images/toko.png)

| Admin | Login |
| :---: | :---: |
| ![Panel admin](docs/images/admin.png) | ![Halaman login](docs/images/login.png) |

## Fitur

- **Toko:** katalog dengan pencarian dan filter, Quick View, keranjang, dan checkout dengan pilihan kurir.
- **Admin:** ringkasan penjualan, pengelolaan produk dan pesanan, serta pengaturan toko.
- **Data terhubung:** perubahan di satu tab langsung tampil di tab lain, termasuk stok dan harga.
- **Ongkir:** endpoint serverless ke API Biteship, dengan tarif cadangan jika API gagal atau belum dipasang.
- **Akun demo:** masuk, daftar, dan lupa password dengan kotak masuk simulasi.

## Mencoba

Klik dua kali `index.html`. Untuk membuka admin, klik **Buka admin** dan pakai akun Admin dari contekan di halaman login.

Test otomatis:

```powershell
npm test
```

## Struktur

```text
index.html       Toko
admin.html       Panel admin
login.html       Masuk, daftar, dan lupa password
js/              Data bersama, akun, dan perilaku modal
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
- [Panduan API ongkir](docs/panduan_api_ongkir.md)
