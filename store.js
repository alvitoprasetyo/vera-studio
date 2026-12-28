// Data dan aturan bersama untuk index.html dan admin.html.
// Script biasa, bukan module, supaya halaman tetap jalan saat dibuka dengan klik dua kali.
(function () {
    const KEY = "vera-demo-v1";
    const UNPAID = "Menunggu Bayar";
    const PHOTO = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=85`;

    const SEED_PRODUCTS = [
        { id: 1, name: "Mantel Wol Merino Noire", category: "Outer", price: 1850000, stock: 8, weight: 1400, sizes: ["S", "M", "L", "XL"], image: PHOTO("1539533018447-63fcce2678e3"), desc: "Mantel panjang berstruktur rapi dari campuran wol merino hangat dengan lapisan furing satin halus." },
        { id: 2, name: "Blazer Tailored Linen", category: "Outer", price: 1290000, stock: 4, weight: 800, sizes: ["XS", "S", "M", "L"], image: PHOTO("1591047139829-d91aecb6caea"), desc: "Blazer boxy modern dengan siluet arsitektural yang cocok untuk gaya kerja maupun kasual editorial." },
        { id: 3, name: "Kemeja Linen Organik Ivory", category: "Atasan", price: 450000, stock: 19, weight: 300, sizes: ["XS", "S", "M", "L", "XL"], image: PHOTO("1598033129183-c4f50c736f10"), desc: "Kemeja santai berbahan 100% linen organik yang sejuk, ringan, dan mudah dipadupadankan." },
        { id: 4, name: "Knit Vest Ribbed Cream", category: "Atasan", price: 520000, stock: 3, weight: 350, sizes: ["S", "M", "L"], image: PHOTO("1576566588028-4147f3842f27"), desc: "Rompi rajut katun lembut bertekstur ribbed untuk layering elegan di cuaca sejuk." },
        { id: 5, name: "Celana Pleated Wide Oatmeal", category: "Bawahan", price: 780000, stock: 11, weight: 500, sizes: ["XS", "S", "M", "L", "XL"], image: PHOTO("1594633312681-425c7b97ccd1"), desc: "Celana berpipa lebar dengan lipatan depan rapi yang memberikan ilusi siluet jenjang." },
        { id: 6, name: "Rok Midi Satin Champagne", category: "Bawahan", price: 690000, stock: 6, weight: 350, sizes: ["XS", "S", "M", "L"], image: PHOTO("1583496661160-fb5886a0aaaa"), desc: "Rok midi potongan bias cut dengan kilau lembut yang jatuh indah saat dikenakan." },
        { id: 7, name: "Tote Bag Kulit Espresso", category: "Aksesori", price: 1450000, stock: 2, weight: 900, sizes: ["One Size"], image: PHOTO("1584917865442-de89df76afd3"), desc: "Tas tote minimalis berbahan kulit nabati dengan kompartemen luas untuk kebutuhan harian." },
        { id: 8, name: "Kacamata Asetat Matte", category: "Aksesori", price: 590000, stock: 15, weight: 150, sizes: ["One Size"], image: PHOTO("1511499767150-a48a237f0083"), desc: "Kacamata hitam berbingkai asetat tipis dengan perlindungan UV400." }
    ];

    // [id, hari lalu, nama, telepon, alamat, kota, kode pos, kurir, pembayaran, status, item [productId, ukuran, qty]]
    const SEED_ORDERS = [
        ["#VR-84920", 0, "Raka Pratama", "081234567890", "Jl. Senopati No. 12", "Jakarta Selatan", "12190", "ekspres", "Transfer Bank / Virtual Account", "Diproses", [[1, "L", 1]]],
        ["#VR-84919", 0, "Nadia Larasati", "081987654321", "Jl. Braga No. 45", "Bandung", "40111", "reguler", "E-Wallet (GoPay / OVO / QRIS)", UNPAID, [[2, "M", 1], [3, "M", 1]]],
        ["#VR-84915", 1, "Dimas Wijaya", "085611223344", "Jl. Kemang Raya No. 8", "Jakarta Selatan", "12730", "instan", "Transfer Bank / Virtual Account", "Dikirim", [[7, "One Size", 1]]],
        ["#VR-84910", 2, "Clara Sutanto", "081344556677", "Jl. Darmo Permai No. 21", "Surabaya", "60226", "reguler", "COD (Bayar di Tempat)", "Selesai", [[5, "S", 2]]],
        ["#VR-84904", 3, "Bagas Adi", "087855667788", "Jl. Malioboro No. 10", "Yogyakarta", "55271", "ekspres", "E-Wallet (GoPay / OVO / QRIS)", "Selesai", [[6, "M", 1], [8, "One Size", 1]]],
        ["#VR-84898", 4, "Sinta Maharani", "081255566677", "Jl. Pandanaran No. 30", "Semarang", "50134", "reguler", "Transfer Bank / Virtual Account", "Selesai", [[3, "S", 2]]],
        ["#VR-84893", 5, "Yusuf Hidayat", "082133344455", "Jl. Gajah Mada No. 17", "Denpasar", "80111", "ekspres", "Transfer Bank / Virtual Account", "Selesai", [[2, "L", 1], [4, "M", 1]]],
        ["#VR-84887", 6, "Maya Kusuma", "085799988877", "Jl. Diponegoro No. 5", "Medan", "20152", "reguler", "E-Wallet (GoPay / OVO / QRIS)", "Selesai", [[8, "One Size", 1], [6, "S", 1]]]
    ];

    const SEED_SETTINGS = {
        storeName: "VÉRA Studio",
        whatsapp: "081298765432",
        email: "admin@verastudio.id",
        rates: { reguler: 15000, ekspres: 30000, instan: 45000 }
    };
    const SEED_COURIERS = {
        reguler: ["Reguler", "3–5 hari kerja"],
        ekspres: ["Ekspres", "1–2 hari kerja"],
        instan: ["Instan", "Tiba hari ini"]
    };

    function seed(now) {
        const orders = SEED_ORDERS.map(([id, daysAgo, customer, phone, address, city, postalCode, rate, payment, status, items], i) => {
            const date = new Date(now);
            date.setDate(date.getDate() - daysAgo);
            date.setMinutes(date.getMinutes() - 20 * (i + 1));
            return {
                id, sample: true, createdAt: date.toISOString(), customer, phone,
                email: customer.toLowerCase().replace(" ", ".") + "@example.com",
                address, city, postalCode,
                courier: SEED_COURIERS[rate][0], eta: SEED_COURIERS[rate][1], shipping: SEED_SETTINGS.rates[rate],
                payment, status,
                items: items.map(([productId, size, qty]) => {
                    const p = SEED_PRODUCTS.find(it => it.id === productId);
                    return { productId, name: p.name, size, qty, price: p.price };
                })
            };
        });
        return { products: SEED_PRODUCTS, orders, settings: SEED_SETTINGS, sampledAt: now.toISOString() };
    }

    // Menggeser tanggal pesanan contoh supaya grafik tetap terisi saat pengunjung kembali.
    function shiftSamples(state, now) {
        const midnight = date => new Date(date).setHours(0, 0, 0, 0);
        const days = Math.round((midnight(now) - midnight(state.sampledAt)) / 86400000);
        if (!(days > 0)) return false;
        state.orders.filter(o => o.sample).forEach(o => {
            const date = new Date(o.createdAt);
            date.setDate(date.getDate() + days);
            o.createdAt = date.toISOString();
        });
        state.orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        state.sampledAt = now.toISOString();
        return true;
    }

    function isValid(state) {
        return Boolean(state && Array.isArray(state.products) && Array.isArray(state.orders) && state.settings && state.settings.rates);
    }

    function formatRp(num) {
        return "Rp " + Number(num).toLocaleString("id-ID");
    }

    const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, c => ENTITIES[c]);
    }

    function sizeLabel(sizes) {
        return sizes.length > 1 ? `${sizes[0]}–${sizes[sizes.length - 1]}` : sizes[0];
    }

    function orderTotal(order) {
        return order.items.reduce((sum, it) => sum + it.price * it.qty, 0) + order.shipping;
    }

    // Menyamakan keranjang dengan produk terbaru. Stok dihitung per produk, gabungan semua ukuran.
    function reconcileCart(cart, products) {
        const used = {};
        const notices = [];
        const result = [];
        cart.forEach(item => {
            const p = products.find(it => it.id === item.id);
            if (!p || !p.sizes.includes(item.size)) {
                notices.push(`${item.name} (${item.size}) tidak lagi tersedia.`);
                return;
            }
            const qty = Math.min(item.qty, p.stock - (used[p.id] || 0));
            if (qty <= 0) {
                notices.push(`Stok ${p.name} (${item.size}) sudah habis.`);
                return;
            }
            used[p.id] = (used[p.id] || 0) + qty;
            if (qty < item.qty) notices.push(`Jumlah ${p.name} (${item.size}) disesuaikan dengan stok.`);
            if (p.price !== item.price) notices.push(`Harga ${p.name} berubah menjadi ${formatRp(p.price)}.`);
            result.push({ id: p.id, name: p.name, price: p.price, image: p.image, size: item.size, qty });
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
            pendingCount: state.orders.filter(o => o.status === UNPAID || o.status === "Diproses").length,
            productCount: state.products.length,
            lowStockCount: state.products.filter(p => p.stock < 5).length,
            averageOrder: paid.length ? Math.round(revenue / paid.length) : 0,
            daily
        };
    }

    function browserStorage() {
        try {
            return window.localStorage;
        } catch {
            return null;
        }
    }

    function createStore(storage, now = () => new Date()) {
        let memory = null;
        // Setelah storage gagal, data hanya hidup di memori tab ini.
        let detached = !storage;

        function write(state) {
            memory = JSON.stringify(state);
            if (detached) return;
            try {
                storage.setItem(KEY, memory);
            } catch {
                detached = true;
            }
        }

        // Selalu baca ulang supaya perubahan dari tab lain tidak tertimpa.
        function read() {
            let state = null;
            try {
                state = JSON.parse(detached ? memory : storage.getItem(KEY));
            } catch {
                state = null;
            }
            if (isValid(state)) return state;
            write(seed(now()));
            return JSON.parse(memory);
        }

        const initial = read();
        if (shiftSamples(initial, now())) write(initial);

        function update(change) {
            const state = read();
            change(state);
            write(state);
        }

        return {
            getState: read,
            saveProduct(product) {
                update(state => {
                    const index = state.products.findIndex(p => p.id === product.id);
                    if (index !== -1) state.products[index] = product;
                    else state.products.unshift({ ...product, id: product.id || Math.max(0, ...state.products.map(p => p.id)) + 1 });
                });
            },
            deleteProduct(id) {
                update(state => { state.products = state.products.filter(p => p.id !== id); });
            },
            setOrderStatus(id, status) {
                update(state => {
                    const order = state.orders.find(o => o.id === id);
                    if (order) order.status = status;
                });
            },
            saveSettings(settings) {
                update(state => { state.settings = settings; });
            },
            placeOrder({ customer, cart, shipping, payment }) {
                const state = read();
                const checked = reconcileCart(cart, state.products);
                if (!checked.cart.length && !checked.notices.length) checked.notices.push("Keranjang masih kosong.");
                if (checked.notices.length) return { ok: false, ...checked };

                let id;
                do id = "#VR-" + Math.floor(10000 + Math.random() * 90000);
                while (state.orders.some(o => o.id === id));

                const order = {
                    id, createdAt: now().toISOString(),
                    customer: customer.name, phone: customer.phone, email: customer.email,
                    address: customer.address, city: customer.city, postalCode: customer.postalCode,
                    courier: shipping.courier, eta: shipping.eta, shipping: shipping.price,
                    payment, status: payment.startsWith("COD") ? "Diproses" : UNPAID,
                    items: checked.cart.map(it => ({ productId: it.id, name: it.name, size: it.size, qty: it.qty, price: it.price }))
                };
                order.items.forEach(it => { state.products.find(p => p.id === it.productId).stock -= it.qty; });
                state.orders.unshift(order);
                write(state);
                return { ok: true, order };
            },
            reset() {
                write(seed(now()));
            }
        };
    }

    globalThis.VeraStore = { KEY, createStore, browserStorage, formatRp, escapeHtml, sizeLabel, orderTotal, reconcileCart, summarize };
})();
