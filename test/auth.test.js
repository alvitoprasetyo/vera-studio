import test from "node:test";
import assert from "node:assert/strict";
import "../js/auth.js";

const A = globalThis.VeraAuth;
const [admin, buyer] = A.DEMO_ACCOUNTS;
function memory() {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) };
}
const fail = () => { throw new Error("diblokir"); };
const blocked = [null, { getItem: fail, setItem: fail, removeItem: fail }, { getItem: () => null, setItem: fail, removeItem: fail }];
const at = (hash = "", search = "", protocol = "https:") => ({ hash, search, protocol });
const raka = { name: " Raka ", email: "Raka@Example.com ", password: "rahasia-uji" };

test("akun demo bisa masuk, juga saat penyimpanan diblokir", async () => {
  for (const storage of [memory(), ...blocked]) {
    assert.equal((await A.login(storage, admin)).account.role, "admin");
    assert.equal((await A.login(storage, buyer)).account.role, "buyer");
    assert.equal((await A.login(storage, { ...admin, password: "salah" })).ok, false);
  }
});

test("pendaftar selalu Buyer, dan password tidak disimpan sebagai teks", async () => {
  const s = memory();
  const r = await A.register(s, { ...raka, role: "admin" });
  assert.deepEqual(r, { ok: true, account: { role: "buyer", name: "Raka", email: "raka@example.com" } });
  assert.ok(!s.getItem(A.ACCOUNTS_KEY).includes(raka.password));
  assert.equal(s.getItem("vera-demo-v1"), null);
  assert.deepEqual(await A.login(s, { email: "raka@example.com", password: raka.password }), r);
  assert.equal((await A.login(s, { ...raka, password: "rahasia-lain" })).ok, false);
});

test("pendaftaran menolak email ganda, input tidak valid, dan penyimpanan diblokir", async () => {
  const s = memory();
  await A.register(s, raka);
  const bad = [raka, { ...raka, email: admin.email }, { ...raka, email: "b@example.com", name: "  " },
    { ...raka, email: "bukan-email" }, { ...raka, email: "b@example.com", password: "pendek" }];
  for (const input of bad) assert.equal((await A.register(s, input)).ok, false);
  assert.equal(JSON.parse(s.getItem(A.ACCOUNTS_KEY)).length, 1);
  for (const storage of blocked) assert.equal((await A.register(storage, raka)).ok, false);
});

test("link reset mengganti password dan hanya bisa dipakai sekali", async () => {
  const s = memory();
  await A.register(s, raka);
  const { ok, token } = A.requestReset(s, { email: raka.email }, 0);
  assert.equal(ok, true);
  assert.equal(A.isResetValid(s, token, 0), true);
  assert.equal((await A.resetPassword(s, { token, password: "pendek" }, 0)).ok, false);
  assert.deepEqual(await A.resetPassword(s, { token, password: "password-baru" }, 0), { ok: true, email: "raka@example.com" });
  assert.equal((await A.login(s, raka)).ok, false);
  assert.equal((await A.login(s, { ...raka, password: "password-baru" })).ok, true);
  assert.equal(A.isResetValid(s, token, 0), false);
  assert.equal((await A.resetPassword(s, { token, password: "password-lain" }, 0)).ok, false);
});

test("link reset kedaluwarsa setelah 15 menit, dan link baru membatalkan yang lama", async () => {
  const s = memory(), limit = 15 * 60 * 1000;
  await A.register(s, raka);
  const old = A.requestReset(s, raka, 0).token;
  assert.equal(A.isResetValid(s, old, limit - 1), true);
  assert.equal(A.isResetValid(s, old, limit), false);
  assert.equal((await A.resetPassword(s, { token: old, password: "password-baru" }, limit)).ok, false);
  const fresh = A.requestReset(s, raka, 0).token;
  assert.equal(A.isResetValid(s, old, 0), false);
  assert.equal(A.isResetValid(s, fresh, 0), true);
  for (const token of ["", undefined, "ngawur"]) assert.equal(A.isResetValid(s, token, 0), false);
});

test("permintaan reset: email asing tetap ok tanpa link, akun demo ditolak", () => {
  assert.deepEqual(A.requestReset(memory(), { email: "tidak@ada.com" }), { ok: true });
  assert.equal(A.requestReset(memory(), admin).ok, false);
});

test("data akun rusak dianggap kosong", async () => {
  for (const raw of ["{", "null", "{}", "[null]"]) {
    const s = memory();
    s.setItem(A.ACCOUNTS_KEY, raw);
    assert.equal((await A.login(s, raka)).ok, false);
    assert.equal((await A.register(s, raka)).ok, true);
  }
});

test("alamat tersimpan per akun dan divalidasi", () => {
  const s = memory();
  const input = { phone: " 0812 ", address: "Jl. Senopati 12", city: "Jakarta", postalCode: "12190" };
  assert.equal(A.savedAddress(s, buyer.email), null);
  assert.equal(A.saveAddress(s, buyer.email, input).ok, true);
  assert.equal(A.saveAddress(s, admin.email, { ...input, city: "Bandung" }).ok, true);
  assert.deepEqual(A.savedAddress(s, buyer.email), { ...input, phone: "0812" });
  assert.equal(A.saveAddress(s, buyer.email, { ...input, city: " " }).ok, false);
  assert.equal(A.saveAddress(s, buyer.email, { ...input, postalCode: "1219" }).ok, false);
  assert.equal(A.savedAddress(s, buyer.email).city, "Jakarta");
  for (const storage of blocked) {
    assert.equal(A.savedAddress(storage, buyer.email), null);
    assert.equal(A.saveAddress(storage, buyer.email, input).ok, false);
  }
});

test("admin hanya terbuka untuk sesi Admin di tab itu", () => {
  const tab = memory();
  assert.equal(A.adminRedirect(tab, at()), "login.html");
  A.startSession(tab, buyer);
  assert.equal(A.adminRedirect(tab, at("#orders")), "login.html#orders");
  A.startSession(tab, admin);
  assert.equal(A.adminRedirect(tab, at()), null);
  assert.deepEqual(A.session(tab), { role: "admin", name: admin.name, email: admin.email });
  assert.equal(A.adminRedirect(memory(), at()), "login.html");
  A.endSession(tab);
  assert.equal(A.session(tab), null);
  assert.equal(A.adminRedirect(tab, at()), "login.html");
});

test("tujuan setelah login hanya halaman yang dikenal", () => {
  assert.equal(A.nextUrl(buyer, at("#orders")), "index.html");
  assert.equal(A.nextUrl(admin, at("#orders")), "admin.html#orders");
  for (const hash of ["", "#produk", "#https://jahat.example", "#//jahat.example", "#orders/../x"]) {
    assert.equal(A.nextUrl(admin, at(hash)), "admin.html");
    assert.equal(A.adminRedirect(memory(), at(hash)), "login.html");
  }
});

test("?peran=admin hanya berlaku di file://", () => {
  assert.equal(A.nextUrl(admin, at("#orders", "", "file:")), "admin.html?peran=admin#orders");
  assert.equal(A.adminRedirect(memory(), at("", "?peran=admin", "file:")), null);
  assert.equal(A.adminRedirect(memory(), at("", "?peran=admin")), "login.html");
});

test("sessionStorage diblokir: admin terbuka, tidak ada redirect", () => {
  for (const storage of blocked) {
    assert.equal(A.adminRedirect(storage, at()), null);
    assert.equal(A.session(storage), null);
    assert.doesNotThrow(() => { A.startSession(storage, admin); A.endSession(storage); });
  }
});
