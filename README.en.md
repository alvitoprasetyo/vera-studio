# VÉRA Studio

[Bahasa Indonesia](README.md) · **English**

**An online fashion store with its own admin panel.** Shoppers pick clothes, apply a voucher, and check out. The order appears on the store owner's screen right away, and the stock drops at the same moment.

### [Open the live demo](https://vera-studio-phi.vercel.app) · [Sign in to the admin panel](https://vera-studio-phi.vercel.app/login.html) · [Discuss your project](#have-a-similar-project)

[![VÉRA Studio store home page](docs/images/toko.png)](https://vera-studio-phi.vercel.app)

> VÉRA Studio is a fictional brand made for a portfolio. You can try the store from start to finish, but payment and shipping are simulated.

The screenshots show the Indonesian version. To switch the site to English, use the language button on any page.

## Problems it solves

Many online store problems only show up after orders start coming in. This project is designed to handle five of them.

| Store owner's problem | How VÉRA Studio handles it |
| :--- | :--- |
| Two people buy the last item at the same time | The database checks stock and creates the order in one step, so the item is only sold once |
| Shoppers keep asking "where is my order?" | Shoppers check the status and tracking number themselves, even without an account |
| Prices and stock in the store don't match the admin's records | The store and admin panel share one database, and changes appear without a refresh |
| The shipping rate service is down | The store falls back to estimated rates, so shoppers can still check out |
| Every price change or promo needs a developer | The owner manages products, stock, vouchers, and orders from the admin panel |

## For shoppers

The catalog has 50 products that can be searched, filtered, and sorted. Shoppers choose a variant, then a size. Sold-out sizes are crossed out, so shoppers know before they reach checkout.

![Catalog with gender and category filters](docs/images/katalog.png)

The order summary stays visible on the checkout page. Shipping, voucher discount, and total are recalculated whenever a choice changes.

![Checkout with voucher and courier options](docs/images/checkout.png)

The phone layout is designed for small screens: a two-column catalog, filters that are easy to tap, and a compact menu.

<p align="center">
  <img src="docs/images/hp-katalog.png" width="300" alt="Catalog on a phone screen">
  &nbsp;&nbsp;
  <img src="docs/images/hp-produk.png" width="300" alt="Product details on a phone screen">
</p>

Shoppers can also:

- buy without an account, or sign up to save their address and order history
- track an order with its order number and their WhatsApp number
- switch between Indonesian and English on every page

## For the store owner

After signing in, the owner sees revenue, orders to process, and items running low. Clicking the order and stock figures opens the matching list.

![Sales overview in the admin panel](docs/images/admin.png)

| Menu | What it does |
| :--- | :--- |
| Overview | View revenue, a 7-day sales chart, and recent orders |
| Products | Add and edit products, variants, sizes, prices, and photos |
| Stock | Quickly update stock for each size |
| Orders | Find orders, change their status, and enter tracking numbers |
| Vouchers | Create, disable, and delete promo codes |
| Settings | Change the store name, contact details, and fallback shipping rates |

## Try it in 3 minutes

1. Open the [catalog](https://vera-studio-phi.vercel.app/katalog.html) and add a product to the cart.
2. Check out with **sample data**, such as a made-up name and address. Use voucher `HUTRI81` for 17% off.
3. Note the order number shown and the sample WhatsApp number you entered.
4. Open the [login page](https://vera-studio-phi.vercel.app/login.html) and sign in with the admin account listed there.
5. Find your order in the Orders menu, change its status to `Shipped` (`Dikirim` in Indonesian), and enter a sample tracking number.
6. [Track the order](https://vera-studio-phi.vercel.app/pesanan.html) as a shopper and see the new status.

The demo admin account is open to every visitor, so do not enter personal data.

## How it works

```mermaid
flowchart LR
    A[Store] <--> D[(Supabase database)]
    B[Admin panel] <--> D
    C[Order tracking] <--> D
    A --> E[Shipping rate service on Vercel]
    E --> F[Biteship]
```

| Part | Technology |
| :--- | :--- |
| Interface | HTML, Tailwind CSS, JavaScript without a framework |
| Database, accounts, and photos | Supabase (PostgreSQL) |
| Shipping rates | Vercel Function and the Biteship API |
| Hosting | Vercel |

### Security

- The database rechecks prices, stock, and vouchers. Prices altered in the browser are rejected.
- Each shopper account can only read its own orders and address.
- The database checks admin rights. They are not just hidden in the interface.
- The shipping API key stays on the server and is never sent to the browser.

### Testing

All 31 automated tests passed on 28 December 2026. Access rules and checkout also have their own [database tests](supabase/tests/access.sql). Manual test results, including failures and tests not yet repeated, are recorded in the [UAT checklist](docs/uat_check.md) (in Indonesian).

## System design

This is the short version. Each section links to a full document, written in Indonesian.

### Use cases

```mermaid
flowchart LR
    Pembeli["Shopper"]
    Admin["Admin"]
    Pembeli --- A(["Search and choose products"])
    Pembeli --- B(["Check out and use vouchers"])
    Pembeli --- C(["Track orders"])
    Pembeli --- D(["Manage account and address"])
    Admin --- E(["View the sales overview"])
    Admin --- F(["Manage products and stock"])
    Admin --- G(["Process orders"])
    Admin --- H(["Manage vouchers and store settings"])
```

Shoppers can buy and track orders without an account. [See all use cases](docs/use_case.md)

### Activity diagram

```mermaid
flowchart TD
    Mulai((Start)) --> Pilih["Shopper chooses products"]
    Pilih --> Checkout["Shopper enters details, courier, and payment"]
    Checkout --> Cek{"Do price, stock, and<br>voucher still match?"}
    Cek -->|No| Ubah["Store explains what changed"]
    Ubah --> Checkout
    Cek -->|Yes| Buat["Stock drops and the order is created"]
    Buat --> Proses["Admin processes and ships the order"]
    Proses --> Lacak["Shopper follows the status and tracking number"]
    Lacak --> Selesai((Done))
```

[See the full flow of each process](docs/activity_diagram.md)

### Sitemap

```mermaid
flowchart LR
    Situs["VÉRA Studio"] --> Beranda["Home"]
    Situs --> Katalog["Catalog"]
    Situs --> Pesanan["Track Order and My Orders"]
    Situs --> Login["Sign in and sign up"]
    Situs --> Profil["Profile"]
    Situs --> Privasi["Privacy and Terms"]
    Situs --> Admin["Admin panel"]
```

[See page contents and navigation](docs/sitemap.md)

### Database schema

```mermaid
erDiagram
    ACCOUNT ||--o| profiles : "stores address in"
    ACCOUNT ||--o| admins : "can be"
    ACCOUNT |o--o{ orders : "places"
    products ||--o{ product_sizes : "has stock"
    orders ||--o{ order_events : "has history"
    vouchers |o..o{ orders : "used in"
    products }o..o{ orders : "bought in"
    settings
```

`ACCOUNT` is Supabase's built-in accounts table. Dotted lines mean the data is copied into the order, so old records stay the same when a product or voucher is deleted. [See columns and access rules](docs/schema_database.md)

## Current status

| Part | Status |
| :--- | :--- |
| Catalog, accounts, vouchers, orders, stock, and admin | Available in the demo |
| Biteship shipping rates | Integrated. The demo account's quota or balance had run out when checked on 28 December 2026, so the store uses estimated rates |
| Payment | Simulated |
| Email and WhatsApp notifications | Not connected yet |

Before it can be used for real sales, the store needs a payment gateway such as Midtrans or Xendit, shipping costs calculated on the server, an email service, and a private admin account.

## Have a similar project?

This store can be a starting point for your brand, with colors, products, and an order flow adapted to it. Tell me what you sell and which part gives you the most trouble right now.

**[See my portfolio](https://alvitoprasetyo.github.io/portfolio-website/)** · **[GitHub profile](https://github.com/alvitoprasetyo)**

---

## For developers

Serve this folder with a local server, such as *Live Server* in VS Code, then open `index.html`. Local pages use the same demo database as the live site.

```powershell
npm test
```

The compiled CSS is in `css/vera.css`. After changing Tailwind classes, rebuild it with:

```powershell
npm run css
```

<details>
<summary>Folder structure</summary>

```text
index.html       Store home page and top products
katalog.html     All products, search, and filters
admin.html       Admin panel
login.html       Sign in, sign up, and forgotten password
profil.html      Account profile and address
pesanan.html     My Orders and order tracking
privasi.html     Privacy and Terms
css/             Style source and compiled output
js/              Database connection, store behavior, accounts, language, and modals
supabase/        Tables, access rules, seed data, and access tests
api/             Shipping rate endpoint (Vercel Function)
test/            Automated tests
docs/            Documentation
```

</details>

Full documents, in Indonesian: [technical documentation](docs/teknis.md), [project brief](docs/project_brief.md), and [test checklist](docs/uat_check.md).
