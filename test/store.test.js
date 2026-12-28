import test from "node:test";
import assert from "node:assert/strict";
import "../js/store.js";

const V = globalThis.VeraStore;
const KEY = "vera-demo-v1";
const now = () => new Date(2026, 11, 28, 12);
function memory(initial) {
  const data = new Map(initial ? [[KEY, initial]] : []);
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}
const customer = { name: "Raka", phone: "0812", email: "r@example.com", address: "Jl. A", city: "Bandung", postalCode: "40111" };
const shipping = { courier: "JNE Reguler", eta: "2 - 3 hari", price: 15000 };
const line = (p, size, qty) => ({ id: p.id, name: p.name, price: p.price, image: p.image, size, qty });
const byId = (s, id) => s.getState().products.find(p => p.id === id);

test("pesanan tersimpan, terlihat dari tab lain, dan mengurangi stok", () => {
  const storage = memory();
  const toko = V.createStore(storage, now), admin = V.createStore(storage, now);
  const p = byId(toko, 1);
  const r = toko.placeOrder({ customer, cart: [line(p, "M", 1), line(p, "L", 2)], shipping, payment: "Transfer Bank / Virtual Account" });
  assert.equal(r.ok, true);
  assert.match(r.order.id, /^#VR-\d{5}$/);
  assert.equal(r.order.status, "Menunggu Bayar");
  assert.equal(admin.getState().orders[0].id, r.order.id);
  assert.equal(byId(admin, 1).stock, p.stock - 3);
  assert.equal(V.orderTotal(r.order), p.price * 3 + 15000);
});

test("COD langsung diproses", () => {
  const s = V.createStore(memory(), now);
  const r = s.placeOrder({ customer, cart: [line(byId(s, 3), "M", 1)], shipping, payment: "COD (Bayar di Tempat)" });
  assert.equal(r.order.status, "Diproses");
});

test("pesanan ditahan jika harga berubah, stok kurang, atau keranjang kosong", () => {
  const s = V.createStore(memory(), now);
  const p = byId(s, 7), cart = [line(p, "One Size", 1)], before = s.getState().orders.length;
  s.saveProduct({ ...p, price: p.price + 1000 });
  const changed = s.placeOrder({ customer, cart, shipping, payment: "COD" });
  assert.equal(changed.ok, false);
  assert.equal(changed.cart[0].price, p.price + 1000);
  assert.equal(changed.notices.length, 1);
  s.saveProduct({ ...p, stock: 0 });
  assert.deepEqual(s.placeOrder({ customer, cart, shipping, payment: "COD" }).cart, []);
  assert.equal(s.placeOrder({ customer, cart: [], shipping, payment: "COD" }).ok, false);
  assert.equal(s.getState().orders.length, before);
});

test("keranjang membatasi total semua ukuran dan membuang ukuran yang dihapus", () => {
  const p = { id: 1, name: "A", price: 10, image: "", stock: 3, sizes: ["S", "M"] };
  const r = V.reconcileCart([line(p, "S", 2), line(p, "M", 2), line(p, "XL", 1)], [p]);
  assert.deepEqual(r.cart.map(i => [i.size, i.qty]), [["S", 2], ["M", 1]]);
  assert.equal(V.reconcileCart([line(p, "S", 1)], []).cart.length, 0);
});

test("pesanan lama tidak berubah saat produk diubah", () => {
  const s = V.createStore(memory(), now);
  const p = byId(s, 3);
  const { order } = s.placeOrder({ customer, cart: [line(p, "M", 1)], shipping, payment: "COD" });
  s.saveProduct({ ...p, name: "Baru", price: 1 });
  assert.equal(s.getState().orders.find(o => o.id === order.id).items[0].name, p.name);
});

test("data rusak dan storage yang diblokir memakai data awal", () => {
  for (const bad of ["{", "null", '{"products":1}']) {
    assert.equal(V.createStore(memory(bad), now).getState().products.length, 8);
  }
  const blocked = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  for (const storage of [null, blocked]) {
    const s = V.createStore(storage, now);
    s.deleteProduct(1);
    assert.equal(s.getState().products.length, 7);
  }
});

test("reset mengembalikan data awal", () => {
  const s = V.createStore(memory(), now);
  s.deleteProduct(1);
  s.saveSettings({ ...s.getState().settings, storeName: "X" });
  s.reset();
  assert.equal(s.getState().products.length, 8);
  assert.equal(s.getState().settings.storeName, "VÉRA Studio");
});

test("ringkasan tidak menghitung pesanan yang belum dibayar", () => {
  const order = (status, price, day) => ({ status, shipping: 0, createdAt: new Date(2026, 11, day, 9).toISOString(), items: [{ price, qty: 1 }] });
  const state = { products: [{ stock: 4 }, { stock: 5 }], orders: [order("Selesai", 100, 28), order("Menunggu Bayar", 900, 28), order("Diproses", 300, 22), order("Selesai", 50, 21)] };
  const r = V.summarize(state, now());
  assert.equal(r.revenue, 450);
  assert.equal(r.averageOrder, 150);
  assert.equal(r.pendingCount, 2);
  assert.equal(r.lowStockCount, 1);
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
  const p = { id: 1, name: "A", price: 20, image: "", stock: 1, sizes: ["S"] };
  const { cart, notices } = V.reconcileCart([{ ...line(p, "S", 2), price: 10 }], [p]);
  assert.deepEqual([cart[0].qty, cart[0].price], [1, 20]);
  assert.match(notices.join(" "), /disesuaikan dengan stok/);
  assert.match(notices.join(" "), /Harga A berubah/);
});

test("grafik tetap terisi untuk pengunjung yang kembali, pesanan asli tidak bergeser", () => {
  const storage = memory();
  const first = V.createStore(storage, now);
  const { order } = first.placeOrder({ customer, cart: [line(byId(first, 3), "M", 1)], shipping, payment: "COD" });
  const later = () => new Date(2027, 0, 20, 12);
  const state = V.createStore(storage, later).getState();
  assert.ok(V.summarize(state, later()).daily.filter(d => d.total > 0).length >= 5);
  assert.equal(state.orders.find(o => o.id === order.id).createdAt, order.createdAt);
  assert.deepEqual(state.orders.map(o => o.createdAt), state.orders.map(o => o.createdAt).sort().reverse());
});
