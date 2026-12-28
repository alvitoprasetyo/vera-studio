import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import handler from "../api/cek-ongkir.js";

const valid = { destination_postal_code: "40111", weight: 800, value: 1290000 };
const post = body => handler.fetch(new Request("http://localhost/api/cek-ongkir", {
  method: "POST", body: typeof body === "string" ? body : JSON.stringify(body)
}));
beforeEach(() => {
  process.env.BITESHIP_API_KEY = "test-key";
  process.env.ORIGIN_POSTAL_CODE = "12190";
});

test("mengirim format Biteship dan merapikan tarif", async t => {
  const call = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, pricing: [
    { courier_name: "JNE", courier_service_name: "YES", price: 30000, duration: "1 - 1 days" },
    { courier_name: "SiCepat", courier_service_name: "Reguler", price: 12000, duration: "2 - 3 days" },
    { courier_name: "Rusak", courier_service_name: "X" }
  ] }));
  const res = await post(valid);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { rates: [
    { courier: "SiCepat Reguler", eta: "2 - 3 hari", price: 12000 },
    { courier: "JNE YES", eta: "1 - 1 hari", price: 30000 }
  ] });
  const [url, options] = call.mock.calls[0].arguments;
  assert.equal(url, "https://api.biteship.com/v1/rates/couriers");
  assert.equal(options.headers.Authorization, "test-key");
  const sent = JSON.parse(options.body);
  assert.equal(sent.origin_postal_code, 12190);
  assert.equal(sent.destination_postal_code, 40111);
  assert.equal(sent.couriers, "jne,jnt,sicepat,anteraja");
  assert.deepEqual([sent.items[0].weight, sent.items[0].value, sent.items[0].quantity], [800, 1290000, 1]);
});

test("menolak input salah tanpa memanggil Biteship", async t => {
  const call = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  const missing = await post({ weight: 800, value: 1 });
  assert.equal(missing.status, 400);
  assert.equal((await missing.json()).error, "Kode pos tujuan wajib diisi");
  for (const body of ["{", "null", { ...valid, destination_postal_code: "4011" }, { ...valid, weight: 0 },
    { ...valid, weight: 50001 }, { ...valid, weight: "800" }, { ...valid, value: -1 }]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await handler.fetch(new Request("http://localhost/api/cek-ongkir"))).status, 405);
  assert.equal(call.mock.callCount(), 0);
});

test("kegagalan Biteship menjadi 502 tanpa membocorkan detail", async t => {
  const replies = [
    async () => { throw new Error("test-key"); },
    async () => Response.json({ success: false, error: "test-key", code: 40001010 }, { status: 400 }),
    async () => new Response("bukan json")
  ];
  const call = t.mock.method(globalThis, "fetch", () => replies.shift()());
  for (const code of [undefined, 40001010, undefined]) {
    const res = await post(valid);
    assert.equal(res.status, 502);
    const text = await res.text();
    assert.doesNotMatch(text, /test-key/);
    assert.equal(JSON.parse(text).code, code);
  }
  assert.equal(call.mock.callCount(), 3);
});

test("konfigurasi yang belum lengkap menjadi 503", async () => {
  delete process.env.BITESHIP_API_KEY;
  assert.equal((await post(valid)).status, 503);
});
