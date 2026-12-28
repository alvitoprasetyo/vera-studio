import test from "node:test";
import assert from "node:assert/strict";
import "../js/auth.js";

const A = globalThis.VeraAuth;
const raka = { name: " Raka ", email: "Raka@Example.com ", password: "rahasia-uji" };
const user = { id: "u1", email: "raka@example.com", user_metadata: { name: "Raka" } };

function fakeDb({ auth = {}, admin = null, upsertError = null } = {}) {
  const calls = [];
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: admin, error: null }), upsert: async row => { calls.push(row); return { error: upsertError }; } };
  globalThis.VeraDb = { calls, from: () => query, auth };
  return calls;
}

test("pendaftaran merapikan isian dan selalu menghasilkan Buyer", async () => {
  let sent;
  fakeDb({ auth: { signUp: async input => { sent = input; return { data: { user, session: {} }, error: null }; } } });
  const r = await A.register({ ...raka, role: "admin" });
  assert.deepEqual(sent, { email: "raka@example.com", password: raka.password, options: { data: { name: "Raka" } } });
  assert.deepEqual(r, { ok: true, account: { id: "u1", role: "buyer", name: "Raka", email: "raka@example.com" } });
});

test("isian pendaftaran yang salah ditolak sebelum dikirim", async () => {
  fakeDb({ auth: { signUp: () => assert.fail("tidak boleh dikirim") } });
  for (const bad of [{ name: "  " }, { name: "x".repeat(101) }, { email: "bukan-email" }, { password: "pendek" }]) {
    assert.equal((await A.register({ ...raka, ...bad })).ok, false);
  }
});

test("pendaftaran tanpa sesi meminta konfirmasi email", async () => {
  fakeDb({ auth: { signUp: async () => ({ data: { user, session: null }, error: null }) } });
  assert.match((await A.register(raka)).error, /mengonfirmasi/);
});

test("pesan gagal masuk membedakan password salah dan jaringan putus", async () => {
  const loginWith = error => {
    fakeDb({ auth: { signInWithPassword: async () => ({ data: {}, error }) } });
    return A.login(raka);
  };
  assert.equal((await loginWith({ code: "invalid_credentials" })).error, "Email atau password salah.");
  assert.equal((await loginWith({ message: "Failed to fetch" })).error, A.NETWORK_ERROR);
});

test("peran admin berasal dari tabel admins", async () => {
  const auth = { getSession: async () => ({ data: { session: { user } }, error: null }) };
  fakeDb({ auth });
  assert.equal((await A.account()).role, "buyer");
  fakeDb({ auth, admin: { user_id: "u1" } });
  assert.equal((await A.account()).role, "admin");
  fakeDb({ auth: { getSession: async () => ({ data: { session: null }, error: null }) } });
  assert.equal(await A.account(), null);
});

test("alamat diperiksa dan dirapikan", async () => {
  const calls = fakeDb();
  const input = { address: " Jl. A ", city: "Bandung", postalCode: "40111" };
  assert.equal((await A.saveAddress("u1", { ...input, postalCode: "4011" })).ok, false);
  assert.equal((await A.saveAddress("u1", { ...input, city: " " })).ok, false);
  assert.equal((await A.saveAddress("u1", input)).ok, true);
  assert.deepEqual(calls, [{ id: "u1", address: "Jl. A", city: "Bandung", postal_code: "40111" }]);
});

test("tujuan setelah masuk hanya halaman yang dikenal", () => {
  assert.equal(A.nextUrl({ role: "admin" }, { hash: "#orders" }), "admin.html#orders");
  assert.equal(A.nextUrl({ role: "admin" }, { hash: "#https://example.com" }), "admin.html");
  assert.equal(A.nextUrl({ role: "buyer" }, { hash: "#orders" }), "index.html");
  assert.equal(A.loginUrl({ hash: "#orders" }), "login.html#orders");
});
