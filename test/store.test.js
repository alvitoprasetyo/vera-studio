import test from "node:test";
import assert from "node:assert/strict";
import "../js/store.js";

const V = globalThis.VeraStore;
const KEY = "vera-demo-v2";
const now = () => new Date(2026, 11, 28, 12);
function memory(initial) {
  const data = new Map(initial ? [[KEY, initial]] : []);
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}
const customer = { name: "Raka", phone: "0812", email: "r@example.com", address: "Jl. A", city: "Bandung", postalCode: "40111" };
const shipping = { courier: "JNE Reguler", eta: "2 - 3 hari", price: 15000 };
const line = (p, color, size, qty) => ({ id: p.id, name: p.name, price: p.price, image: p.image, color, size, qty });
const byId = (s, id) => s.getState().products.find(p => p.id === id);

test("pesanan tersimpan, terlihat dari tab lain, dan mengurangi stok", () => {
  const storage = memory();
  const toko = V.createStore(storage, now), admin = V.createStore(storage, now);
  const p = byId(toko, 1);
  const r = toko.placeOrder({ customer, cart: [line(p, "Camel", "M", 1), line(p, "Camel", "L", 2)], shipping, payment: "Transfer Bank / Virtual Account" });
  assert.equal(r.ok, true);
  assert.match(r.order.id, /^#VR-\d{5}$/);
  assert.equal(r.order.status, "Menunggu Bayar");
  assert.equal(admin.getState().orders[0].id, r.order.id);
  assert.equal(V.totalStock(byId(admin, 1)), V.totalStock(p) - 3);
  assert.equal(V.findSize(byId(admin, 1), "Camel", "M").stock, V.findSize(p, "Camel", "M").stock - 1);
  assert.equal(V.findSize(byId(admin, 1), "Hitam", "M").stock, V.findSize(p, "Hitam", "M").stock);
  assert.equal(V.orderTotal(r.order), p.price * 3 + 15000);
});

test("COD langsung diproses", () => {
  const s = V.createStore(memory(), now);
  const r = s.placeOrder({ customer, cart: [line(byId(s, 3), "Ivory", "M", 1)], shipping, payment: "COD (Bayar di Tempat)" });
  assert.equal(r.order.status, "Diproses");
});

test("pesanan ditahan jika harga berubah, stok kurang, atau keranjang kosong", () => {
  const s = V.createStore(memory(), now);
  const p = byId(s, 7), cart = [line(p, "Merah", "One Size", 1)], before = s.getState().orders.length;
  s.saveProduct({ ...p, price: p.price + 1000 });
  const changed = s.placeOrder({ customer, cart, shipping, payment: "COD" });
  assert.equal(changed.ok, false);
  assert.equal(changed.cart[0].price, p.price + 1000);
  assert.equal(changed.notices.length, 1);
  s.setStock(7, "Merah", "One Size", 0);
  assert.deepEqual(s.placeOrder({ customer, cart, shipping, payment: "COD" }).cart, []);
  assert.equal(s.placeOrder({ customer, cart: [], shipping, payment: "COD" }).ok, false);
  assert.equal(s.getState().orders.length, before);
});

test("keranjang membatasi per varian dan membuang varian yang dihapus", () => {
  const p = { id: 1, name: "A", price: 10, image: "", variants: [{ color: "Hitam", sizes: [{ size: "S", stock: 3 }] }, { color: "Putih", sizes: [{ size: "S", stock: 1 }] }] };
  const r = V.reconcileCart([line(p, "Hitam", "S", 3), line(p, "Putih", "S", 2), line(p, "Hitam", "XL", 1)], [p]);
  assert.deepEqual(r.cart.map(i => [i.color, i.size, i.qty]), [["Hitam", "S", 3], ["Putih", "S", 1]]);
  assert.equal(r.notices.length, 2);
  assert.equal(V.reconcileCart([line(p, "Hitam", "S", 1)], []).cart.length, 0);
});

test("data lama yang datar dikonversi ke produk > varian > size tanpa kehilangan stok", () => {
  const state = V.createStore(memory(), now).getState();
  const nested = structuredClone(state.products);
  state.products.forEach(p => { p.variants = V.skusOf(p); });
  assert.deepEqual(V.createStore(memory(JSON.stringify(state)), now).getState().products, nested);
});

test("produk teratas urut dari yang terlaris, tanpa stok habis dan pesanan belum dibayar", () => {
  const product = (id, stock) => ({ id, variants: [{ color: "A", sizes: [{ size: "S", stock }] }] });
  const order = (status, productId, qty) => ({ status, items: [{ productId, qty }] });
  const state = {
    products: [product(1, 5), product(2, 5), product(3, 0), product(4, 5)],
    orders: [order("Selesai", 2, 1), order("Diproses", 4, 3), order("Selesai", 3, 9), order("Menunggu Bayar", 1, 9)]
  };
  assert.deepEqual(V.topProducts(state, 2).map(p => p.id), [4, 2]);
  assert.deepEqual(V.topProducts(state, 9).map(p => p.id), [4, 2, 1]);
});

test("foto yang memenuhi penyimpanan ditolak tanpa merusak data", () => {
  const storage = memory();
  const s = V.createStore(storage, now), p = byId(s, 1);
  assert.equal(s.saveProduct({ ...p, image: "x".repeat(4000000) }), false);
  const { setItem } = storage;
  storage.setItem = () => { throw new Error("QuotaExceededError"); };
  assert.equal(s.saveProduct({ ...p, name: "Baru" }), false);
  storage.setItem = setItem;
  assert.deepEqual(byId(s, 1), p);
  assert.equal(s.saveProduct({ ...p, name: "Baru" }), true);
  assert.equal(byId(V.createStore(storage, now), 1).name, "Baru");
});

test("katalog awal: 50 produk, tiga gender, dan contoh stok habis di tiap gender", () => {
  const { products } = V.createStore(memory(), now).getState();
  assert.equal(products.length, 50);
  assert.equal(new Set(products.map(p => p.image)).size, 50);
  for (const gender of ["Male", "Female", "Kids"]) {
    const list = products.filter(p => p.gender === gender);
    assert.ok(list.length >= 16);
    assert.ok(list.some(p => V.totalStock(p) === 0));
  }
});

test("ongkir perkiraan berbeda menurut wilayah dan berat", () => {
  const rates = { reguler: 15000, ekspres: 30000, instan: 45000 };
  const reguler = (postal, weight) => V.estimateShipping(rates, postal, weight)[0].price;
  assert.deepEqual(["12190", "40111", "60226", "99111"].map(p => reguler(p, 300)), [15000, 18000, 25500, 54000]);
  assert.equal(reguler("40111", 1000), 18000);
  assert.equal(reguler("40111", 1001), 36000);
  assert.deepEqual(["12190", "40111"].map(p => V.estimateShipping(rates, p, 300).map(o => o.courier).includes("Instan")), [true, false]);
  assert.deepEqual(V.estimateShipping(rates, "00000", 300), []);
});

test("HUTRI81 berlaku dan memotong total, bukan ongkir", () => {
  const s = V.createStore(memory(), now), p = byId(s, 3);
  const voucher = V.checkVoucher(s.getState().vouchers, " hutri81 ", p.price);
  assert.deepEqual([voucher.ok, voucher.code, voucher.discount], [true, "HUTRI81", 76500]);
  const { order } = s.placeOrder({ customer, cart: [line(p, "Ivory", "M", 1)], shipping, payment: "COD", voucher });
  assert.deepEqual([order.voucher, order.discount], ["HUTRI81", 76500]);
  assert.equal(V.orderTotal(order), p.price - 76500 + 15000);
});

test("voucher ditolak jika asing, nonaktif, kurang belanja, atau berubah saat checkout", () => {
  const s = V.createStore(memory(), now), p = byId(s, 3), cart = [line(p, "Ivory", "M", 1)];
  const check = (code, subtotal) => V.checkVoucher(s.getState().vouchers, code, subtotal);
  s.saveVoucher({ code: "hemat10", percent: 10, minSpend: 500000, active: true });
  assert.equal(check("HEMAT10", 499999).ok, false);
  assert.equal(check("HEMAT10", 500000).discount, 50000);
  assert.equal(check("NGAWUR", 1).ok, false);
  const seen = check("HUTRI81", p.price), before = s.getState().orders.length;
  s.saveVoucher({ code: "HUTRI81", percent: 5, minSpend: 0, active: true });
  assert.equal(s.placeOrder({ customer, cart, shipping, payment: "COD", voucher: seen }).ok, false);
  s.saveVoucher({ code: "HUTRI81", percent: 17, minSpend: 0, active: false });
  assert.equal(s.placeOrder({ customer, cart, shipping, payment: "COD", voucher: seen }).ok, false);
  assert.equal(s.getState().orders.length, before);
  assert.equal(s.getState().vouchers.length, 2);
  s.deleteVoucher("HUTRI81");
  assert.equal(check("HUTRI81", 1).ok, false);
});

test("pesanan lama tidak berubah saat produk diubah", () => {
  const s = V.createStore(memory(), now);
  const p = byId(s, 3);
  const { order } = s.placeOrder({ customer, cart: [line(p, "Ivory", "M", 1)], shipping, payment: "COD" });
  s.saveProduct({ ...p, name: "Baru", price: 1 });
  assert.equal(s.getState().orders.find(o => o.id === order.id).items[0].name, p.name);
});

test("data rusak dan storage yang diblokir memakai data awal", () => {
  for (const bad of ["{", "null", '{"products":1}']) {
    assert.equal(V.createStore(memory(bad), now).getState().products.length, 50);
  }
  const blocked = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  for (const storage of [null, blocked]) {
    const s = V.createStore(storage, now);
    s.deleteProduct(1);
    assert.equal(s.getState().products.length, 49);
  }
});

test("reset mengembalikan data awal", () => {
  const s = V.createStore(memory(), now);
  s.deleteProduct(1);
  s.saveSettings({ ...s.getState().settings, storeName: "X" });
  s.reset();
  assert.equal(s.getState().products.length, 50);
  assert.equal(s.getState().settings.storeName, "VÉRA Studio");
});

test("ringkasan tidak menghitung pesanan yang belum dibayar", () => {
  const order = (status, price, day) => ({ status, shipping: 0, createdAt: new Date(2026, 11, day, 9).toISOString(), items: [{ price, qty: 1 }] });
  const state = { products: [4, 5, 0].map(stock => ({ variants: [{ sizes: [{ stock }] }] })), orders: [order("Selesai", 100, 28), order("Menunggu Bayar", 900, 28), order("Diproses", 300, 22), order("Selesai", 50, 21)] };
  const r = V.summarize(state, now());
  assert.equal(r.revenue, 450);
  assert.equal(r.averageOrder, 150);
  assert.equal(r.pendingCount, 2);
  assert.deepEqual([r.lowStockCount, r.soldOutCount], [1, 1]);
  assert.deepEqual(r.daily.map(d => d.total), [300, 0, 0, 0, 0, 0, 100]);
});

test("data awal mengisi grafik", () => {
  const s = V.createStore(memory(), now);
  assert.ok(V.summarize(s.getState(), now()).daily.filter(d => d.total > 0).length >= 5);
});

test("format tampilan", () => {
  assert.equal(V.escapeHtml(`<b a="x">'&`), "&lt;b a=&quot;x&quot;&gt;&#39;&amp;");
  assert.equal(V.sizeLabel(["S", "M", "L"]), "S–L");
  assert.equal(V.sizeLabel(["One Size"]), "One Size");
});

test("harga dan stok yang berubah bersamaan sama-sama diberitahukan", () => {
  const p = { id: 1, name: "A", price: 20, image: "", variants: [{ color: "Hitam", sizes: [{ size: "S", stock: 1 }] }] };
  const { cart, notices } = V.reconcileCart([{ ...line(p, "Hitam", "S", 2), price: 10 }], [p]);
  assert.deepEqual([cart[0].qty, cart[0].price], [1, 20]);
  assert.match(notices.join(" "), /disesuaikan dengan stok/);
  assert.match(notices.join(" "), /Harga A berubah/);
});

test("grafik tetap terisi untuk pengunjung yang kembali, pesanan asli tidak bergeser", () => {
  const storage = memory();
  const first = V.createStore(storage, now);
  const { order } = first.placeOrder({ customer, cart: [line(byId(first, 3), "Ivory", "M", 1)], shipping, payment: "COD" });
  const later = () => new Date(2027, 0, 20, 12);
  const state = V.createStore(storage, later).getState();
  assert.ok(V.summarize(state, later()).daily.filter(d => d.total > 0).length >= 5);
  assert.equal(state.orders.find(o => o.id === order.id).createdAt, order.createdAt);
  assert.deepEqual(state.orders.map(o => o.createdAt), state.orders.map(o => o.createdAt).sort().reverse());
});
