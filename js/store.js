// Data dan aturan bersama untuk halaman toko, admin, dan lacak pesanan.
// Script biasa, bukan module, supaya bisa dipakai semua halaman tanpa build.
(function () {
    const UNPAID = "Menunggu Bayar";
    const STATUSES = [UNPAID, "Diproses", "Dikirim", "Selesai"];
    // Tarif cadangan dari Jakarta: angka pertama kode pos menentukan wilayah.
    // shortcut: satu tarif per wilayah, tarif per kota datang dari API Biteship.
    // [pengali tarif, estimasi reguler, estimasi ekspres]
    const ZONES = {
        1: [1, "1–2 hari kerja", "1 hari kerja"],     // Jabodetabek
        4: [1.2, "2–3 hari kerja", "1 hari kerja"],   // Jawa Barat & Banten
        5: [1.5, "2–4 hari kerja", "1–2 hari kerja"], // Jawa Tengah & DIY
        6: [1.7, "3–4 hari kerja", "1–2 hari kerja"], // Jawa Timur
        3: [2, "3–5 hari kerja", "2 hari kerja"],     // Sumatra bagian selatan
        8: [2.4, "3–5 hari kerja", "2 hari kerja"],   // Bali & Nusa Tenggara
        2: [2.6, "4–6 hari kerja", "2–3 hari kerja"], // Sumatra bagian utara
        7: [2.8, "4–6 hari kerja", "2–3 hari kerja"], // Kalimantan
        9: [3.6, "5–8 hari kerja", "3–4 hari kerja"]  // Sulawesi, Maluku & Papua
    };

    // rates adalah tarif 1 kg di Jabodetabek; berat dibulatkan ke atas per kg.
    function estimateShipping(rates, postalCode, weight) {
        const zone = ZONES[postalCode[0]];
        if (!zone) return [];
        const [factor, regulerEta, ekspresEta] = zone;
        const price = rate => Math.round(rate * factor * Math.max(1, Math.ceil(weight / 1000)) / 500) * 500;
        const options = [
            { courier: "Reguler", eta: regulerEta, price: price(rates.reguler) },
            { courier: "Ekspres", eta: ekspresEta, price: price(rates.ekspres) }
        ];
        if (postalCode[0] === "1") options.push({ courier: "Instan", eta: "Tiba hari ini", price: price(rates.instan) });
        return options;
    }

    function formatRp(num) {
        return "Rp " + Number(num).toLocaleString("id-ID");
    }

    const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, c => ENTITIES[c]);
    }

    // Database menyimpan Male, Female, dan Kids; yang tampil di halaman bahasa Indonesia.
    const GENDERS = { Male: "Pria", Female: "Wanita", Kids: "Anak" };
    const genderLabel = gender => GENDERS[gender] || gender;
    const needsAction = order => order.status === UNPAID || order.status === "Diproses";

    // ----- Produk: 3 layer, produk > varian (warna) > size -----
    const skusOf = product => product.variants.flatMap(v => v.sizes.map(s => ({ color: v.color, size: s.size, stock: s.stock })));
    const sizesOf = product => [...new Set(skusOf(product).map(s => s.size))];
    const stockOf = variant => variant.sizes.reduce((sum, s) => sum + s.stock, 0);
    const totalStock = product => product.variants.reduce((sum, v) => sum + stockOf(v), 0);
    const findSize = (product, color, size) => product.variants.find(v => v.color === color)?.sizes.find(s => s.size === size);

    // state.sold berisi jumlah terjual dari pesanan yang sudah dibayar; produk yang stoknya habis dilewati.
    function topProducts(state, count) {
        const sold = p => state.sold[p.id] || 0;
        return state.products
            .filter(p => totalStock(p) > 0)
            .sort((a, b) => sold(b) - sold(a))
            .slice(0, count);
    }

    function sizeLabel(sizes) {
        return sizes.length > 1 ? `${sizes[0]}–${sizes[sizes.length - 1]}` : sizes[0];
    }

    // ----- Voucher -----
    const cleanCode = code => code.trim().toUpperCase();

    function checkVoucher(vouchers, input, subtotal) {
        const code = cleanCode(input);
        const voucher = vouchers.find(v => v.code === code);
        if (!voucher) return { ok: false, error: `Kode voucher ${code} tidak ditemukan.` };
        if (!voucher.active) return { ok: false, error: `Voucher ${code} sudah tidak berlaku.` };
        if (subtotal < voucher.minSpend) return { ok: false, error: `Voucher ${code} berlaku mulai belanja ${formatRp(voucher.minSpend)}.` };
        return { ok: true, code, percent: voucher.percent, discount: Math.round(subtotal * voucher.percent / 100) };
    }

    const subtotalOf = items => items.reduce((sum, it) => sum + it.price * it.qty, 0);

    function orderTotal(order) {
        return subtotalOf(order.items) - (order.discount || 0) + order.shipping;
    }

    // Menyamakan keranjang dengan produk terbaru. Stok dihitung per varian warna dan ukuran.
    function reconcileCart(cart, products) {
        const used = new Map();
        const notices = [];
        const result = [];
        cart.forEach(item => {
            const label = `(${item.color}, ${item.size})`;
            const p = products.find(it => it.id === item.id);
            const variant = p && findSize(p, item.color, item.size);
            if (!variant) {
                notices.push(`${item.name} ${label} tidak lagi tersedia.`);
                return;
            }
            const taken = used.get(variant) || 0;
            const qty = Math.min(item.qty, variant.stock - taken);
            if (qty <= 0) {
                notices.push(`Stok ${p.name} ${label} sudah habis.`);
                return;
            }
            used.set(variant, taken + qty);
            if (qty < item.qty) notices.push(`Jumlah ${p.name} ${label} disesuaikan dengan stok.`);
            if (p.price !== item.price) notices.push(`Harga ${p.name} berubah menjadi ${formatRp(p.price)}.`);
            result.push({ id: p.id, name: p.name, price: p.price, image: p.image, color: item.color, size: item.size, qty });
        });
        return { cart: result, notices };
    }

    function summarize(state, now) {
        const paid = state.orders.filter(o => o.status !== UNPAID);
        const revenue = paid.reduce((sum, o) => sum + orderTotal(o), 0);
        const daily = [6, 5, 4, 3, 2, 1, 0].map(daysAgo => {
            const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
            return {
                label: day.toLocaleDateString("id-ID", { weekday: "short" }),
                total: paid
                    .filter(o => new Date(o.createdAt).toDateString() === day.toDateString())
                    .reduce((sum, o) => sum + orderTotal(o), 0)
            };
        });
        return {
            revenue,
            orderCount: state.orders.length,
            pendingCount: state.orders.filter(needsAction).length,
            productCount: state.products.length,
            lowStockCount: state.products.filter(p => totalStock(p) > 0 && totalStock(p) < 5).length,
            soldOutCount: state.products.filter(p => totalStock(p) === 0).length,
            averageOrder: paid.length ? Math.round(revenue / paid.length) : 0,
            daily
        };
    }

    // ----- Pesanan -----
    const needsTracking = order => !/instan/i.test(order.courier);

    // Tahapan untuk ditampilkan. at kosong jika tahap itu dilewati atau belum terjadi.
    function orderSteps(order) {
        const paidLater = order.status === UNPAID || order.events.some(e => e.status === UNPAID);
        const current = STATUSES.indexOf(order.status);
        return STATUSES.filter(status => status !== UNPAID || paidLater).map(status => {
            const done = STATUSES.indexOf(status) <= current;
            const event = done && order.events.findLast(e => e.status === status);
            return { status, done, at: event ? event.at : null };
        });
    }

    // 0812…, 62812…, dan +62 812-… dianggap nomor yang sama, seperti normalize_phone di database.
    const normalizePhone = phone => phone.replace(/\D/g, "").replace(/^(62)?0*/, "");

    function matchesOrder(order, input) {
        const query = input.trim().toLowerCase();
        if ([order.id, order.customer].some(text => text.toLowerCase().includes(query))) return true;
        const phone = /^[\d\s+()-]+$/.test(query) && normalizePhone(query);
        return Boolean(phone) && normalizePhone(order.phone).includes(phone);
    }

    // ----- Bentuk baris database menjadi bentuk yang dipakai halaman -----
    function toProduct({ product_sizes, description, ...product }) {
        const variants = [];
        [...product_sizes].sort((a, b) => a.position - b.position).forEach(({ color, size, stock }) => {
            let variant = variants.find(v => v.color === color);
            if (!variant) variants.push(variant = { color, sizes: [] });
            variant.sizes.push({ size, stock });
        });
        return { ...product, desc: description, variants };
    }

    function toOrder({ created_at, postal_code, tracking_number, order_events, events, ...order }) {
        return {
            ...order,
            createdAt: created_at,
            postalCode: postal_code,
            trackingNumber: tracking_number,
            events: events || [...order_events].sort((a, b) => a.id - b.id)
        };
    }

    // ----- Database -----
    const NETWORK_ERROR = "Koneksi gagal. Periksa internet, lalu coba lagi.";

    // Error tanpa kode berarti jawabannya tidak pernah sampai, jadi hasilnya belum pasti (unsure).
    function check({ data, error }) {
        if (!error) return data;
        const message = !error.code ? NETWORK_ERROR
            : error.code === "P0001" ? error.message
            : error.code === "42501" ? "Akun ini tidak punya izin. Masuk lagi sebagai admin."
            : "Data tidak bisa disimpan. Periksa lagi isinya.";
        throw Object.assign(new Error(message), { unsure: !error.code });
    }

    // Aturan akses tidak menghasilkan error, hanya nol baris yang berubah.
    function checkChanged(result) {
        if (!check(result).length) throw new Error("Tidak ada yang berubah. Muat ulang halaman, lalu coba lagi.");
    }

    // withOrders hanya untuk admin; pembeli tidak bisa membaca semua pesanan.
    function createStore(db, { withOrders = false } = {}) {
        let state = { products: [], vouchers: [], orders: [], sold: {}, settings: null };
        let latest = 0;

        // shortcut: 1000 pesanan terbaru (batas Supabase), hitung ringkasan di database jika sudah lebih.
        async function fetchOrders(userId) {
            let query = db.from("orders").select("*, order_events(id, status, at)").order("created_at", { ascending: false });
            if (userId) query = query.eq("user_id", userId);
            return check(await query).map(toOrder);
        }

        async function load() {
            const turn = ++latest;
            const [products, vouchers, settings, sold, orders] = await Promise.all([
                db.from("products").select("*, product_sizes(color, size, stock, position)").order("id").then(check),
                db.from("vouchers").select("code, percent, minSpend:min_spend, active").order("created_at", { ascending: false }).then(check),
                db.from("settings").select("storeName:store_name, whatsapp, email, rates").single().then(check),
                db.rpc("sold_counts").then(check),
                withOrders ? fetchOrders() : []
            ]);
            // Jawaban lama yang datang terlambat tidak menimpa yang lebih baru.
            if (turn !== latest) return;
            state = {
                products: products.map(toProduct), vouchers, settings, orders,
                sold: Object.fromEntries(sold.map(s => [s.product_id, s.qty]))
            };
        }

        return {
            load,
            getState: () => state,
            ordersOf: fetchOrders,
            // Memanggil onChange saat data berubah di perangkat mana pun, dan saat tab dibuka lagi.
            subscribe(tables, onChange) {
                let timer = null;
                const notify = () => {
                    clearTimeout(timer);
                    timer = setTimeout(onChange, 300);
                };
                const channel = db.channel("perubahan");
                tables.forEach(table => channel.on("postgres_changes", { event: "*", schema: "public", table }, notify));
                channel.subscribe();
                document.addEventListener("visibilitychange", () => { if (!document.hidden) notify(); });
            },
            // stock null pada size berarti pertahankan stok terbaru di database.
            async saveProduct(product) {
                check(await db.rpc("save_product", { p_product: product }));
                await load();
            },
            // shortcut: foto lama tidak dihapus dari Storage, bersihkan jika kuota 1 GB mulai penuh.
            async uploadPhoto(blob) {
                const path = crypto.randomUUID() + ".jpg";
                const { error } = await db.storage.from("product-photos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
                if (error) throw new Error("Foto gagal diunggah. Coba lagi.");
                return db.storage.from("product-photos").getPublicUrl(path).data.publicUrl;
            },
            async deleteProduct(id) {
                checkChanged(await db.from("products").delete().eq("id", id).select("id"));
                await load();
            },
            async setStock(id, color, size, stock) {
                checkChanged(await db.from("product_sizes").update({ stock }).match({ product_id: id, color, size }).select("size"));
                await load();
            },
            async saveVoucher({ code, percent, minSpend, active }) {
                checkChanged(await db.from("vouchers").upsert({ code: cleanCode(code), percent, min_spend: minSpend, active }).select("code"));
                await load();
            },
            async deleteVoucher(code) {
                checkChanged(await db.from("vouchers").delete().eq("code", code).select("code"));
                await load();
            },
            async updateOrder(id, { status, trackingNumber }) {
                checkChanged(await db.from("orders").update({ status, tracking_number: trackingNumber || null }).eq("id", id).select("id"));
                await load();
            },
            async saveSettings({ storeName, whatsapp, email, rates }) {
                checkChanged(await db.from("settings").update({ store_name: storeName, whatsapp, email, rates }).eq("id", 1).select("id"));
                await load();
            },
            // requestId yang sama tidak pernah membuat pesanan kedua, jadi aman dicoba ulang.
            async placeOrder({ requestId, customer, cart, shipping, payment, voucher = null }) {
                const result = check(await db.rpc("place_order", {
                    p_request_id: requestId, p_customer: customer, p_shipping: shipping, p_payment: payment, p_voucher: voucher,
                    p_items: cart.map(it => ({ productId: it.id, color: it.color, size: it.size, qty: it.qty, price: it.price }))
                }));
                return result.ok ? { ok: true, order: toOrder(result.order) } : result;
            },
            // null jika nomor pesanan dan WhatsApp tidak cocok.
            async trackOrder(id, phone) {
                const order = check(await db.rpc("track_order", { p_id: id, p_phone: phone }));
                return order && toOrder(order);
            }
        };
    }

    globalThis.VeraStore = { STATUSES, createStore, formatRp, escapeHtml, genderLabel, needsAction, sizeLabel, skusOf, sizesOf, stockOf, totalStock, findSize, topProducts, checkVoucher, estimateShipping, subtotalOf, orderTotal, reconcileCart, summarize, needsTracking, orderSteps, matchesOrder, toProduct, toOrder };
})();
