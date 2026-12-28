import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../js/bahasa.js";
import "../js/store.js";

const { en, t } = globalThis.VeraLang;

test("semua produk contoh punya terjemahan nama dan deskripsi", () => {
  const read = name => readFileSync(new URL(`../supabase/migrations/${name}`, import.meta.url), "utf8");
  const [, newName, newDescription] = read("20261228090250_rename_joggers.sql").match(/name = '([^']+)', description = '([^']+)'/);
  const seed = read("20261228075751_seed.sql").replace(/^\(5,'[^']+'(.*)'[^']+'\),$/m, `(5,'${newName}'$1'${newDescription}'),`);
  const products = [...seed.matchAll(/^\(\d+,'([^']+)','(?:Male|Female|Kids)',.*'([^']+)'\),?$/gm)];
  assert.equal(products.length, 50);
  products.forEach(([, name, description]) => {
    assert.notEqual(en(name), name);
    assert.notEqual(en(description), description);
  });
});

test("teks gabungan diterjemahkan per bagian", () => {
  const cases = {
    "Wanita · Atasan": "Female · Tops",
    "1 varian · S–XL": "1 variant · S–XL",
    "1. Pilih Varian": "1. Choose Variant",
    "Hitam, S (habis)": "Black, S (sold out)",
    "(Hitam, S × 2)": "(Black, S × 2)",
    "Mantel Wol Merah (Merah, S) ditambahkan ke keranjang": "Red Wool Coat (Red, S) added to your bag",
    "Reguler (1–2 hari kerja)": "Regular (1–2 business days)",
    "diskon 17%, min. Rp 100.000": "17% off, min. Rp 100.000",
    "Katalog | VÉRA Studio": "Catalog | VÉRA Studio",
    "3 ukuran, stok 12": "3 sizes, stock 12",
    "6 menipis (< 5)": "6 low (< 5)",
    "Hapus voucher HUTRI81? Ini tidak bisa dibatalkan.": "Delete voucher HUTRI81? This cannot be undone.",
    "1,9jt": "1.9M"
  };
  Object.entries(cases).forEach(([id, expected]) => assert.equal(en(id), expected));
});

test("beberapa pemberitahuan sekaligus diterjemahkan satu per satu", () => {
  const p = { id: 1, name: "Mantel Wol Merah", price: 1790000, image: "", variants: [{ color: "Merah", sizes: [{ size: "S", stock: 1 }, { size: "M", stock: 0 }] }] };
  const item = (size, qty) => ({ ...p, price: 1, color: "Merah", size, qty });
  const { notices } = globalThis.VeraStore.reconcileCart([item("S", 2), item("M", 1), item("L", 1)], [p]);
  assert.equal(en(notices.join(" ")), "The quantity of Red Wool Coat (Red, S) was adjusted to the stock. "
    + "The price of Red Wool Coat changed to Rp 1.790.000. Red Wool Coat (Red, M) is sold out. Red Wool Coat (Red, L) is no longer available.");
});

test("teks tanpa terjemahan dan mode Indonesia tidak berubah", () => {
  ["Kemeja Baru dari Admin", "Dewi Lestari (Jakarta Timur, 13220)", "Jl. Contoh No. 5, Bandung 40111", "Rp 1.850.000", "constructor"]
    .forEach(text => assert.equal(en(text), text));
  assert.equal(t("Masuk"), "Masuk");
});
