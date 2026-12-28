// Perantara ke Biteship supaya API key tidak pernah sampai ke browser.
const BITESHIP_URL = "https://api.biteship.com/v1/rates/couriers";
const COURIERS = "jne,jnt,sicepat,anteraja";

const fail = (status, error) => Response.json({ error }, { status });
const isIntegerIn = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

async function readRates(response) {
    const { success, pricing, code } = await response.json();
    if (!response.ok || !success || !Array.isArray(pricing)) {
        throw Object.assign(new Error(`Biteship menjawab ${response.status}, kode ${code}`), { code });
    }
    return pricing
        .filter(p => Number.isFinite(p.price))
        .sort((a, b) => a.price - b.price)
        .map(p => ({
            courier: `${p.courier_name} ${p.courier_service_name}`,
            eta: String(p.duration ?? "").replace(/days?/i, "hari").replace(/hours?/i, "jam"),
            price: p.price
        }));
}

export default {
    async fetch(request) {
        if (request.method !== "POST") return fail(405, "Gunakan metode POST");

        const body = await request.json().catch(() => null);
        const postalCode = body?.destination_postal_code;
        if (!postalCode) return fail(400, "Kode pos tujuan wajib diisi");
        if (!/^\d{5}$/.test(postalCode)) return fail(400, "Kode pos tujuan harus 5 angka");
        if (!isIntegerIn(body.weight, 1, 50000)) return fail(400, "Berat paket tidak valid");
        if (!isIntegerIn(body.value, 0, 1000000000)) return fail(400, "Nilai paket tidak valid");

        const { BITESHIP_API_KEY, ORIGIN_POSTAL_CODE } = process.env;
        if (!BITESHIP_API_KEY || !ORIGIN_POSTAL_CODE) return fail(503, "Layanan ongkir belum dikonfigurasi");

        try {
            const response = await fetch(BITESHIP_URL, {
                method: "POST",
                headers: { Authorization: BITESHIP_API_KEY, "Content-Type": "application/json" },
                body: JSON.stringify({
                    origin_postal_code: Number(ORIGIN_POSTAL_CODE),
                    destination_postal_code: Number(postalCode),
                    couriers: COURIERS,
                    items: [{ name: "Pakaian", category: "fashion", value: body.value, weight: body.weight, quantity: 1 }]
                }),
                signal: AbortSignal.timeout(6000)
            });
            return Response.json({ rates: await readRates(response) });
        } catch (error) {
            console.error("Cek ongkir gagal:", error.message);
            // Hanya kode angka Biteship yang diteruskan, supaya penyebabnya bisa dicek tanpa membuka log.
            const code = Number.isInteger(error.code) ? error.code : undefined;
            return Response.json({ error: "Layanan ongkir sedang tidak tersedia", code }, { status: 502 });
        }
    }
};
