# Schema Database

**Nama Proyek:** Website E-Commerce Fashion Store & Admin Panel — **VÉRA Studio**

**Berlaku untuk:** versi `3.0.0`, disusun dari `supabase/migrations/` per 28 Desember 2026

**Database:** PostgreSQL di Supabase, schema `public`

Dokumen ini menjelaskan tabel, hubungan, aturan akses, dan fungsi database. Jika ada perbedaan, file di `supabase/migrations/` yang berlaku.

## 1. Diagram Relasi (ERD)

```mermaid
erDiagram
    AUTH_USERS ||--o| ADMINS : "bisa menjadi"
    AUTH_USERS ||--o| PROFILES : "menyimpan alamat"
    AUTH_USERS |o--o{ ORDERS : "membuat"
    PRODUCTS ||--o{ PRODUCT_SIZES : "punya stok"
    ORDERS ||--o{ ORDER_EVENTS : "punya riwayat"
    VOUCHERS |o..o{ ORDERS : "kodenya disalin ke"
    PRODUCTS }o..o{ ORDERS : "disalin ke items"

    AUTH_USERS {
        uuid id PK
        text email
        jsonb raw_user_meta_data "berisi nama"
    }
    ADMINS {
        uuid user_id PK, FK
    }
    PROFILES {
        uuid id PK, FK
        text address
        text city
        text postal_code
    }
    PRODUCTS {
        bigint id PK
        text name
        text gender
        text category
        integer price
        integer weight
        text image
        text description
    }
    PRODUCT_SIZES {
        bigint product_id PK, FK
        text color PK
        text size PK
        integer stock
        integer position
    }
    VOUCHERS {
        text code PK
        integer percent
        integer min_spend
        boolean active
        timestamptz created_at
    }
    ORDERS {
        text id PK
        uuid request_id UK
        uuid user_id FK
        timestamptz created_at
        text customer
        text phone
        text email
        text address
        text city
        text postal_code
        text courier
        text eta
        integer shipping
        text voucher
        integer discount
        text payment
        text status
        text tracking_number
        jsonb items
    }
    ORDER_EVENTS {
        bigint id PK
        text order_id FK
        text status
        timestamptz at
    }
    SETTINGS {
        integer id PK
        text store_name
        text whatsapp
        text email
        jsonb rates
    }
```

Garis utuh adalah *foreign key*. Garis putus-putus adalah data yang disalin tanpa *foreign key*. `AUTH_USERS` adalah tabel `auth.users` milik Supabase, dan hanya kolom yang relevan yang ditampilkan. `SETTINGS` berdiri sendiri.

## 2. Hubungan Antartabel

| Dari | Ke | Jenis | Saat induknya dihapus |
| :--- | :--- | :--- | :--- |
| `admins.user_id` | `auth.users.id` | Satu ke nol atau satu | Status admin ikut terhapus |
| `profiles.id` | `auth.users.id` | Satu ke nol atau satu | Alamat ikut terhapus |
| `orders.user_id` | `auth.users.id` | Satu ke banyak, boleh kosong | Pesanan tetap ada, `user_id` dikosongkan |
| `product_sizes.product_id` | `products.id` | Satu ke banyak | Varian dan stok ikut terhapus |
| `order_events.order_id` | `orders.id` | Satu ke banyak | Riwayat ikut terhapus |

## 3. Rincian Tabel

Semua kolom wajib diisi, kecuali yang ditandai *boleh kosong*. Nilai uang memakai rupiah utuh, dan berat memakai gram.

### `products`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `id` | `bigint` | *Primary key*, dibuat otomatis |
| `name` | `text` | 1–200 karakter |
| `gender` | `text` | `Male`, `Female`, atau `Kids`. Halaman menampilkannya sebagai Pria, Wanita, dan Anak |
| `category` | `text` | `Outer`, `Atasan`, `Bawahan`, `Dress`, atau `Aksesori` |
| `price` | `integer` | Minimal 0 |
| `weight` | `integer` | Lebih dari 0, dipakai untuk ongkir |
| `image` | `text` | Alamat foto |
| `description` | `text` | Bawaan: teks kosong |

Pilihan gender dan kategori dibatasi oleh form admin, bukan oleh database.

### `product_sizes`

Setiap baris adalah satu kombinasi yang bisa dibeli, misalnya Hitam ukuran M.

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `product_id` | `bigint` | Bagian *primary key*, merujuk `products` |
| `color` | `text` | Bagian *primary key*, 1–40 karakter. Ini nama varian |
| `size` | `text` | Bagian *primary key*, 1–20 karakter |
| `stock` | `integer` | 0–100.000, jadi stok tidak bisa minus |
| `position` | `integer` | Urutan tampil |

### `vouchers`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `code` | `text` | *Primary key*, 1–20 karakter, huruf kapital tanpa spasi di ujung |
| `percent` | `integer` | 1–100 |
| `min_spend` | `integer` | Minimal 0. Bawaan: 0 |
| `active` | `boolean` | Bawaan: `true` |
| `created_at` | `timestamptz` | Waktu dibuat, terisi otomatis |

### `orders`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `id` | `text` | *Primary key*, contohnya `#VR-1A2B3C4D` |
| `request_id` | `uuid` | Unik, mencegah pesanan ganda |
| `user_id` | `uuid` | *Boleh kosong* untuk pesanan tamu |
| `created_at` | `timestamptz` | Waktu pesanan, terisi otomatis |
| `customer`, `phone`, `email` | `text` | Data penerima |
| `address`, `city`, `postal_code` | `text` | Alamat kirim |
| `courier`, `eta` | `text` | Kurir dan perkiraan tiba yang dipilih |
| `shipping` | `integer` | Ongkir |
| `voucher` | `text` | *Boleh kosong*. Kode voucher yang dipakai |
| `discount` | `integer` | Potongan dalam rupiah. Bawaan: 0 |
| `payment` | `text` | Metode pembayaran |
| `status` | `text` | `Menunggu Bayar`, `Diproses`, `Dikirim`, atau `Selesai` |
| `tracking_number` | `text` | *Boleh kosong*, 1–60 karakter. Wajib untuk `Dikirim` dan `Selesai`, kecuali kurir instan |
| `items` | `jsonb` | Salinan barang saat dibeli |

Panjang dan format data penerima diperiksa oleh `place_order`, bukan oleh aturan kolom.

Contoh isi `items`:

```json
[
  {
    "productId": 1,
    "name": "Mantel Wol Merino Noire",
    "color": "Camel",
    "size": "M",
    "qty": 1,
    "price": 1850000
  }
]
```

Total tidak disimpan. Rumusnya: jumlah `price × qty`, dikurangi `discount`, ditambah `shipping`.

### `order_events`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `id` | `bigint` | *Primary key*, dibuat otomatis |
| `order_id` | `text` | Merujuk `orders` |
| `status` | `text` | Status baru |
| `at` | `timestamptz` | Waktu perubahan, terisi otomatis |

### `profiles`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `id` | `uuid` | *Primary key*, sama dengan ID akun |
| `address` | `text` | 1–300 karakter |
| `city` | `text` | 1–100 karakter |
| `postal_code` | `text` | Tepat 5 angka |

Baris baru dibuat saat pembeli pertama kali menyimpan alamat. Nama dan email tersimpan di `auth.users`.

### `admins`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `user_id` | `uuid` | *Primary key*, merujuk `auth.users`. Akun yang ada di sini adalah admin |

### `settings`

| Kolom | Tipe | Aturan dan kegunaan |
| :--- | :--- | :--- |
| `id` | `integer` | *Primary key*, selalu 1, jadi tabel ini hanya punya satu baris |
| `store_name` | `text` | Nama toko |
| `whatsapp`, `email` | `text` | Kontak toko |
| `rates` | `jsonb` | Tarif cadangan per kg, misalnya `{"reguler": 15000, "ekspres": 30000, "instan": 45000}` |

## 4. Indeks

Selain indeks otomatis dari *primary key* dan `request_id`:

| Indeks | Kolom | Kegunaan |
| :--- | :--- | :--- |
| `orders_user_id_idx` | `orders.user_id` | Mencari pesanan milik satu akun |
| `order_events_order_id_idx` | `order_events.order_id` | Mengambil riwayat satu pesanan |

## 5. Fungsi dan Trigger

| Nama | Dipanggil oleh | Kegunaan |
| :--- | :--- | :--- |
| `place_order` | Semua | Memeriksa isi pesanan, mengurangi stok, dan membuat pesanan dalam satu transaksi |
| `track_order` | Semua | Mengambil satu pesanan jika nomor pesanan dan WhatsApp cocok, tanpa alamat dan email |
| `sold_counts` | Semua | Menghitung jumlah terjual per produk, tanpa pesanan `Menunggu Bayar` |
| `is_admin` | Semua | Memeriksa apakah akun yang masuk adalah admin |
| `save_product` | Admin | Menyimpan produk beserta varian dan stoknya sekaligus |
| `log_order_status` | Trigger `orders_log_status` | Menulis `order_events` saat pesanan dibuat atau statusnya berubah |
| `normalize_phone` | Fungsi lain | Menyamakan format nomor telepon |
| `format_rp` | Fungsi lain | Menulis angka sebagai rupiah di pesan |
| `order_events_json` | Fungsi lain | Menyusun riwayat pesanan sebagai JSON |

`place_order`, `track_order`, `sold_counts`, dan `log_order_status` berjalan dengan hak pemilik fungsi (`security definer`). Dengan begitu, tamu bisa membuat atau melacak pesanan tanpa diberi akses langsung ke tabel `orders`.

## 6. Aturan Akses

*Row Level Security* aktif di semua tabel pada schema `public`.

| Tabel | Tamu | Pembeli | Admin |
| :--- | :--- | :--- | :--- |
| `products`, `product_sizes` | Baca | Baca | Baca, tambah, ubah, hapus |
| `vouchers` | Baca yang aktif | Baca yang aktif | Baca, tambah, ubah, hapus |
| `settings` | Baca | Baca | Baca, ubah |
| `orders` | Tidak ada | Baca miliknya | Baca semua, ubah `status` dan `tracking_number` |
| `order_events` | Tidak ada | Baca miliknya | Baca semua |
| `profiles` | Tidak ada | Baca, buat, dan ubah miliknya | Sama seperti pembeli, hanya miliknya |
| `admins` | Tidak ada | Tidak melihat baris apa pun | Baca barisnya sendiri |

* Pesanan hanya bisa dibuat lewat `place_order`.
* Tidak ada peran yang bisa menghapus pesanan dari halaman.
* Admin hanya bisa ditambahkan lewat dashboard Supabase.

## 7. Storage dan Realtime

**Storage:** bucket `product-photos` menyimpan foto produk. Semua orang bisa melihat fotonya, tetapi hanya admin yang bisa mengunggah. File harus JPEG dan maksimal 2 MB.

**Realtime:** perubahan di `products`, `product_sizes`, `vouchers`, `settings`, dan `orders` dikirim ke halaman yang sedang terbuka, sesuai aturan akses masing-masing akun.

## 8. Alasan Rancangan

* **Barang pesanan disalin ke `items`.** Mengubah atau menghapus produk tidak mengubah catatan pesanan lama. Konsekuensinya, database tidak menjamin `productId` masih merujuk ke produk yang ada.
* **Kode voucher disalin tanpa *foreign key*.** Voucher bisa dihapus tanpa merusak pesanan yang pernah memakainya.
* **Stok ada di tingkat ukuran.** Stok varian dan produk dihitung dari jumlahnya, jadi tidak ada angka ganda yang bisa berbeda.
* **`request_id` dibuat browser.** Percobaan ulang setelah koneksi putus tidak membuat pesanan kedua.
* **Admin berada di tabel terpisah.** Pengguna tidak bisa mengangkat dirinya sendiri dengan mengubah profil.

## 9. File Migrasi

Jalankan berurutan menurut nama file.

| File | Isi |
| :--- | :--- |
| `20261228075624_schema.sql` | Tabel, indeks, aturan akses, storage, dan realtime |
| `20261228075747_functions.sql` | Fungsi, trigger, dan izin memanggilnya |
| `20261228075751_seed.sql` | 50 produk, stok, voucher `HUTRI81`, dan pengaturan awal |
| `20261228082734_demo_orders.sql` | 20 pesanan contoh `#VR-DEMO…` |
| `20261228090250_rename_joggers.sql` | Perbaikan nama dan deskripsi satu produk |

Aturan akses dan checkout diuji lewat `supabase/tests/access.sql`.
