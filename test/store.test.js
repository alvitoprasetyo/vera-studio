import test from "node:test";
import assert from "node:assert/strict";
import "../js/store.js";

const V = globalThis.VeraStore;
const now = () => new Date(2026, 11, 28, 12);
const line = (p, color, size, qty) => ({ id: p.id, name: p.name, price: p.price, image: p.image, color, size, qty });

test("baris database menjadi produk > varian > size sesuai urutannya", () => {
  const p = V.toProduct({ id: 1, name: "A", description: "D", product_sizes: [
    { color: "Putih", size: "S", stock: 1, position: 3 }, { color: "Hitam", size: "M", stock: 5, position: 2 }, { color: "Hitam", size: "S", stock: 4, position: 1 }
  ] });
  assert.deepEqual(p, { id: 1, name: "A", desc: "D", variants: [
    { color: "Hitam", sizes: [{ size: "S", stock: 4 }, { size: "M", stock: 5 }] }, { color: "Putih", sizes: [{ size: "S", stock: 1 }] }
  ] });
});

const row = { id: "#VR-1A2B3C4D", created_at: "2026-12-28T03:00:00Z", customer: "Raka", phone: "+62 812-3456-7890", courier: "JNE Reguler", postal_code: "40111", tracking_number: null };
const order = (status, ...events) => V.toOrder({ ...row, status, order_events: events.map((s, i) => ({ id: i, status: s, at: "t" + i })) });
const summary = o => V.orderSteps(o).map(s => [s.status, s.done, s.at]);

test("tahapan pesanan memakai waktu perubahan terakhir", () => {
  const o = V.toOrder({ ...row, status: "Diproses", order_events: [{ id: 2, status: "Diproses", at: "t2" }, { id: 1, status: "Menunggu Bayar", at: "t1" }] });
  assert.equal(o.events[0].status, "Menunggu Bayar");
  assert.deepEqual(summary(o), [["Menunggu Bayar", true, "t1"], ["Diproses", true, "t2"], ["Dikirim", false, null], ["Selesai", false, null]]);
});

test("COD tidak punya tahap menunggu bayar", () => {
  assert.deepEqual(summary(order("Diproses", "Diproses")), [["Diproses", true, "t0"], ["Dikirim", false, null], ["Selesai", false, null]]);
});

test("status yang dikembalikan tidak menandai tahap berikutnya selesai, dan tahap yang dilewati tanpa waktu", () => {
  assert.deepEqual(summary(order("Diproses", "Diproses", "Dikirim", "Diproses")), [["Diproses", true, "t2"], ["Dikirim", false, null], ["Selesai", false, null]]);
  assert.deepEqual(summary(order("Selesai", "Diproses", "Selesai"))[1], ["Dikirim", true, null]);
});

test("pencarian pesanan: nomor, nama, dan tiga cara menulis WhatsApp", () => {
  const o = order("Diproses", "Diproses");
  for (const query of ["", "1a2b", "#VR-1A2B3C4D", " raka", "081234567890", "6281234567890", "+62 812-3456", "3456"]) assert.ok(V.matchesOrder(o, query), query);
  for (const query of ["Nadia", "0813", "VR-9", "0"]) assert.ok(!V.matchesOrder(o, query), query);
});

test("kurir instan tidak butuh resi", () => {
  assert.equal(V.needsTracking({ courier: "Instan" }), false);
  assert.equal(V.needsTracking({ courier: "JNE Reguler" }), true);
});

test("checkout mengirim id permintaan dan membedakan jaringan putus dari penolakan", async () => {
  let sent;
  const store = answer => V.createStore({ rpc: async (name, input) => { sent = input; return answer; } });
  const input = { requestId: "r1", customer: {}, cart: [{ id: 3, name: "A", image: "x", color: "Ivory", size: "M", qty: 1, price: 10 }], shipping: {}, payment: "COD" };
  const r = await store({ data: { ok: true, order: { ...row, status: "Diproses", events: [] } }, error: null }).placeOrder(input);
  assert.equal(r.order.postalCode, "40111");
  assert.equal(sent.p_request_id, "r1");
  assert.deepEqual(sent.p_items, [{ productId: 3, color: "Ivory", size: "M", qty: 1, price: 10 }]);
  assert.deepEqual(await store({ data: { ok: false, notices: ["habis"] }, error: null }).placeOrder(input), { ok: false, notices: ["habis"] });
  await assert.rejects(store({ data: null, error: { message: "Failed to fetch" } }).placeOrder(input), e => e.unsure === true);
  await assert.rejects(store({ data: null, error: { code: "P0001", message: "Metode pembayaran tidak valid" } }).placeOrder(input), e => e.unsure === false && /Metode/.test(e.message));
});

test("perubahan yang diblokir aturan akses dilaporkan gagal, bukan berhasil", async () => {
  const query = { update: () => query, eq: () => query, select: async () => ({ data: [], error: null }) };
  await assert.rejects(V.createStore({ from: () => query }).updateOrder("#VR-1", { status: "Diproses" }), /Tidak ada yang berubah/);
});

test("produk teratas urut dari yang terlaris, tanpa stok habis", () => {
  const product = (id, stock) => ({ id, variants: [{ color: "A", sizes: [{ size: "S", stock }] }] });
  const state = { products: [product(1, 5), product(2, 5), product(3, 0), product(4, 5)], sold: { 2: 1, 3: 9, 4: 3 } };
  assert.deepEqual(V.topProducts(state, 2).map(p => p.id), [4, 2]);
  assert.deepEqual(V.topProducts(state, 9).map(p => p.id), [4, 2, 1]);
});

test("voucher ditolak jika asing, nonaktif, atau kurang belanja, dan total memotong subtotal saja", () => {
  const vouchers = [{ code: "HUTRI81", percent: 17, minSpend: 0, active: true }, { code: "HEMAT10", percent: 10, minSpend: 500000, active: true }, { code: "LAMA", percent: 5, minSpend: 0, active: false }];
  assert.deepEqual(V.checkVoucher(vouchers, " hutri81 ", 450000), { ok: true, code: "HUTRI81", percent: 17, discount: 76500 });
  assert.equal(V.checkVoucher(vouchers, "HEMAT10", 499999).ok, false);
  assert.equal(V.checkVoucher(vouchers, "HEMAT10", 500000).discount, 50000);
  assert.equal(V.checkVoucher(vouchers, "LAMA", 1).ok, false);
  assert.equal(V.checkVoucher(vouchers, "NGAWUR", 1).ok, false);
  assert.equal(V.orderTotal({ items: [{ price: 450000, qty: 1 }], discount: 76500, shipping: 15000 }), 388500);
});

test("keranjang membatasi per varian dan membuang varian yang dihapus", () => {
  const p = { id: 1, name: "A", price: 10, image: "", variants: [{ color: "Hitam", sizes: [{ size: "S", stock: 3 }] }, { color: "Putih", sizes: [{ size: "S", stock: 1 }] }] };
  const r = V.reconcileCart([line(p, "Hitam", "S", 3), line(p, "Putih", "S", 2), line(p, "Hitam", "XL", 1)], [p]);
  assert.deepEqual(r.cart.map(i => [i.color, i.size, i.qty]), [["Hitam", "S", 3], ["Putih", "S", 1]]);
  assert.equal(r.notices.length, 2);
  assert.equal(V.reconcileCart([line(p, "Hitam", "S", 1)], []).cart.length, 0);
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

test("gender tampil dalam bahasa Indonesia, dan hanya dua status yang perlu diproses", () => {
  assert.deepEqual(["Male", "Female", "Kids", "Lain"].map(V.genderLabel), ["Pria", "Wanita", "Anak", "Lain"]);
  assert.deepEqual(V.STATUSES.filter(status => V.needsAction({ status })), ["Menunggu Bayar", "Diproses"]);
});
