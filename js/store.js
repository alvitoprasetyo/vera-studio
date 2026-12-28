// Data dan aturan bersama untuk halaman toko dan admin.
// Script biasa, bukan module, supaya halaman tetap jalan saat dibuka dengan klik dua kali.
(function () {
    const KEY = "vera-demo-v2";
    const UNPAID = "Menunggu Bayar";
    // Batas localStorage sekitar 5 juta karakter; sisanya dicadangkan untuk pesanan dan akun.
    const MAX_SIZE = 4000000;
    const PHOTO = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=85`;

    // [id, nama, gender, kategori, harga, berat (gram), ukuran, { warna: stok per ukuran }, foto, deskripsi]
    const SEED_PRODUCTS = [
        [1, "Mantel Wol Merino Noire", "Female", "Outer", 1850000, 1400, ["S", "M", "L", "XL"], { Camel: [1, 3, 2, 1], Hitam: [0, 2, 1, 0] }, "1539533018447-63fcce2678e3", "Mantel panjang berstruktur rapi dari campuran wol merino hangat dengan lapisan furing satin halus."],
        [2, "Blazer Tailored Linen", "Male", "Outer", 1290000, 800, ["S", "M", "L", "XL"], { Cokelat: [0, 1, 1, 0], Navy: [1, 0, 1, 0] }, "1598915850252-fb07ad1e6768", "Blazer modern dengan siluet arsitektural yang cocok untuk gaya kerja maupun kasual editorial."],
        [3, "Kemeja Linen Organik Ivory", "Male", "Atasan", 450000, 300, ["S", "M", "L", "XL"], { Ivory: [4, 6, 5, 2], "Biru Muda": [3, 4, 0, 1] }, "1598033129183-c4f50c736f10", "Kemeja berbahan 100% linen organik yang sejuk, ringan, dan mudah dipadupadankan."],
        [4, "Knit Vest Ribbed Cream", "Female", "Atasan", 520000, 350, ["S", "M", "L"], { Krem: [1, 2, 0] }, "1588271968087-4c51abe05afc", "Rajutan katun lembut bertekstur ribbed untuk layering elegan di cuaca sejuk."],
        [5, "Celana Pleated Wide Oatmeal", "Female", "Bawahan", 780000, 500, ["XS", "S", "M", "L", "XL"], { "Dusty Pink": [2, 3, 4, 1, 0], Oatmeal: [1, 2, 3, 2, 1] }, "1594633312681-425c7b97ccd1", "Celana berpipa lebar dengan lipatan depan rapi yang memberikan ilusi siluet jenjang."],
        [6, "Rok Midi Satin Champagne", "Female", "Bawahan", 690000, 350, ["XS", "S", "M", "L"], { Hitam: [0, 0, 0, 0], Champagne: [0, 0, 0, 0] }, "1583496661160-fb5886a0aaaa", "Rok midi potongan bias cut dengan kilau lembut yang jatuh indah saat dikenakan."],
        [7, "Tote Bag Kulit Espresso", "Female", "Aksesori", 1450000, 900, ["One Size"], { Merah: [2], Espresso: [1] }, "1584917865442-de89df76afd3", "Tas minimalis berbahan kulit nabati dengan kompartemen luas untuk kebutuhan harian."],
        [8, "Kacamata Asetat Matte", "Female", "Aksesori", 590000, 150, ["One Size"], { Emas: [9], Hitam: [6] }, "1511499767150-a48a237f0083", "Kacamata hitam berbingkai tipis dengan perlindungan UV400."],
        [9, "Kaos Katun Essential", "Male", "Atasan", 189000, 200, ["S", "M", "L", "XL"], { Putih: [12, 18, 15, 9], Hitam: [10, 14, 0, 6], Navy: [5, 8, 7, 3] }, "1521572163474-6864f9cf17ab", "Kaos katun combed berpotongan reguler dengan kerah rib yang tidak mudah melar."],
        [10, "Kemeja Oxford Klasik", "Male", "Atasan", 425000, 320, ["S", "M", "L", "XL"], { "Biru Muda": [4, 7, 6, 2], Putih: [5, 8, 4, 3] }, "1624835567150-0c530a20d8cc", "Kemeja oxford rapi yang nyaman untuk kantor dan mudah digulung untuk akhir pekan."],
        [11, "Kemeja Motif Mikro", "Male", "Atasan", 465000, 310, ["S", "M", "L", "XL"], { Abu: [2, 4, 3, 0], Marun: [1, 2, 2, 1] }, "1602810320073-1230c46d89d4", "Kemeja katun halus dengan motif mikro yang terlihat polos dari kejauhan."],
        [12, "Kemeja Kotak Flanel Ringan", "Male", "Atasan", 399000, 330, ["S", "M", "L", "XL"], { Marun: [3, 5, 5, 2], Putih: [2, 3, 0, 0] }, "1642764873654-9eef0467b342", "Kemeja kotak dari flanel ringan yang tetap sejuk di cuaca tropis."],
        [13, "Hoodie Fleece Mocha", "Male", "Atasan", 549000, 650, ["S", "M", "L", "XL"], { Mocha: [3, 6, 6, 4], Hitam: [4, 5, 2, 0] }, "1611817757591-c3f345024273", "Hoodie fleece tebal bersiluet santai dengan tudung berlapis ganda."],
        [14, "Hoodie Relaxed Abu", "Male", "Atasan", 529000, 620, ["S", "M", "L", "XL"], { Abu: [5, 7, 4, 2], Hijau: [0, 2, 1, 0] }, "1556821840-3a63f95609a7", "Hoodie harian bertekstur lembut dengan potongan relaxed dan manset rib."],
        [15, "Jaket Denim Raw", "Male", "Outer", 899000, 950, ["S", "M", "L", "XL"], { Denim: [2, 3, 2, 1] }, "1611312449408-fcece27cdbb7", "Jaket denim raw dengan kerah korduroi kontras dan jahitan ganda."],
        [16, "Parka Kanvas Olive", "Male", "Outer", 1150000, 1100, ["S", "M", "L", "XL"], { Olive: [1, 3, 2, 0], Hitam: [2, 2, 1, 1] }, "1548883354-94bcfe321cbb", "Parka kanvas tahan angin dengan empat saku depan dan tudung yang bisa disetel."],
        [17, "Jaket Korduroi Sherpa", "Male", "Outer", 1090000, 1050, ["S", "M", "L", "XL"], { Krem: [2, 4, 3, 1], Cokelat: [1, 1, 0, 0] }, "1787435903217-7c73593affbf", "Jaket korduroi berkerah sherpa yang hangat tanpa terasa berat."],
        [18, "Jaket Kulit Biker", "Male", "Outer", 2450000, 1600, ["S", "M", "L", "XL"], { Hitam: [0, 0, 0, 0] }, "1675877879221-871aa9f7c314", "Jaket kulit asli bergaya biker dengan ritsleting asimetris."],
        [19, "Jogger Twill Khaki", "Male", "Bawahan", 459000, 450, ["S", "M", "L", "XL"], { Khaki: [4, 6, 5, 3], Hitam: [3, 5, 4, 0] }, "1473966968600-fa801b869a1a", "Jogger twill elastis dengan pinggang serut dan ujung kaki rib."],
        [20, "Jeans Slim Hitam", "Male", "Bawahan", 589000, 700, ["28", "30", "32", "34"], { Hitam: [2, 5, 6, 3] }, "1718252540511-e958742e4165", "Jeans slim fit dengan sedikit stretch dan warna hitam yang tidak mudah pudar."],
        [21, "Celana Ankle Tapered", "Male", "Bawahan", 525000, 420, ["28", "30", "32", "34"], { Hitam: [3, 4, 4, 2], Abu: [0, 1, 2, 0] }, "1584865288642-42078afe6942", "Celana tapered sepanjang mata kaki yang rapi dipakai dengan sneakers atau loafers."],
        [22, "Ikat Pinggang Kulit", "Male", "Aksesori", 349000, 250, ["One Size"], { Cokelat: [11], Hitam: [7] }, "1664286074176-5206ee5dc878", "Ikat pinggang kulit sapi utuh dengan gesper logam antik."],
        [23, "Jam Tangan Strap Kulit", "Male", "Aksesori", 1290000, 200, ["One Size"], { Cokelat: [3] }, "1631286964587-d0f26936b263", "Jam tangan analog berdial gelap dengan strap kulit yang bisa diganti."],
        [24, "Blus V-Neck Merah", "Female", "Atasan", 489000, 250, ["S", "M", "L", "XL"], { Merah: [3, 5, 4, 1], Hitam: [2, 4, 2, 0] }, "1761117228880-df2425bd70da", "Blus berkerah V yang jatuh lembut, pas untuk rapat maupun makan malam."],
        [25, "Blus Tanpa Lengan Ivory", "Female", "Atasan", 379000, 220, ["S", "M", "L"], { Ivory: [4, 6, 3], Sage: [2, 0, 1] }, "1770294758906-c8762abb2c8b", "Blus berkancing tanpa lengan dari campuran linen yang ringan."],
        [26, "Blus Floral Ikat Depan", "Female", "Atasan", 349000, 210, ["S", "M", "L", "XL"], { Merah: [5, 7, 4, 2], Navy: [3, 3, 2, 0] }, "1789110521592-044c58391f7f", "Blus motif bunga dengan detail ikat depan yang bisa dikencangkan."],
        [27, "Sweater Rajut Oversized", "Female", "Atasan", 629000, 600, ["S", "M", "L"], { Krem: [3, 5, 4], Abu: [2, 2, 0] }, "1574201635302-388dd92a4c3f", "Sweater rajut ribbed berpotongan oversized dengan lengan panjang menutup pergelangan."],
        [28, "Sweater Rajut Cokelat", "Female", "Atasan", 599000, 560, ["S", "M", "L"], { Cokelat: [1, 2, 1] }, "1773747310662-e7cc9e681226", "Sweater rajut halus berkerah bulat dengan warna cokelat tua yang hangat."],
        [29, "Trench Coat Klasik", "Female", "Outer", 1690000, 1200, ["S", "M", "L", "XL"], { Beige: [2, 4, 3, 1], Hitam: [1, 3, 2, 0] }, "1633821879282-0c4e91f96232", "Trench coat berikat pinggang dari gabardin katun tahan percikan air."],
        [30, "Mantel Wol Merah", "Female", "Outer", 1790000, 1350, ["S", "M", "L"], { Merah: [0, 0, 0] }, "1685571310105-73020ae623cd", "Mantel wol berwarna merah tegas dengan potongan lurus sepanjang lutut."],
        [31, "Rok Midi Floral", "Female", "Bawahan", 459000, 330, ["S", "M", "L"], { Biru: [4, 5, 3] }, "1789110854735-67c4e4737aa2", "Rok midi bermotif bunga biru putih dengan pinggang elastis."],
        [32, "Rok Midi Polkadot", "Female", "Bawahan", 439000, 320, ["S", "M", "L", "XL"], { Merah: [3, 4, 2, 1], Hitam: [2, 5, 3, 0] }, "1789110519584-ce21260be4e6", "Rok midi polkadot dengan siluet A-line yang bergerak ringan."],
        [33, "Kulot Linen Sage", "Female", "Bawahan", 429000, 350, ["S", "M", "L", "XL"], { Sage: [4, 6, 5, 2], Hitam: [3, 4, 0, 1] }, "1789110520410-4fce7246f844", "Kulot linen berpinggang serut yang sejuk dan longgar."],
        [34, "Syal Sutra Motif", "Female", "Aksesori", 289000, 100, ["One Size"], { Koral: [8] }, "1577744607819-3959f69592c1", "Syal bermotif cerah yang bisa dipakai di leher, rambut, atau tas."],
        [35, "Kaos Katun Anak", "Kids", "Atasan", 119000, 120, ["2Y", "4Y", "6Y", "8Y"], { Putih: [10, 12, 9, 7], Kuning: [6, 8, 5, 0] }, "1622290291468-a28f7a7dc6a8", "Kaos katun lembut tanpa label gatal untuk kulit anak yang sensitif."],
        [36, "Bodysuit Bayi Organik", "Kids", "Atasan", 139000, 90, ["3M", "6M", "12M"], { Putih: [7, 9, 6], Pink: [4, 0, 3] }, "1622290319146-7b63df48a635", "Bodysuit katun organik dengan kancing bawah agar mudah mengganti popok."],
        [37, "Kaos Melange Anak", "Kids", "Atasan", 129000, 120, ["2Y", "4Y", "6Y", "8Y"], { "Biru Muda": [5, 7, 6, 4], Abu: [3, 4, 2, 0] }, "1564584217132-2271feaeb3c5", "Kaos melange ringan yang cepat kering setelah bermain."],
        [38, "Kaos Henley Saku Anak", "Kids", "Atasan", 149000, 140, ["2Y", "4Y", "6Y", "8Y"], { Putih: [2, 3, 4, 1] }, "1620508458727-85ff8a78d160", "Kaos henley berkancing dengan saku denim kontras."],
        [39, "Kemeja Motif Anak", "Kids", "Atasan", 189000, 160, ["4Y", "6Y", "8Y"], { Hitam: [3, 2, 0], Navy: [1, 3, 2] }, "1529776292731-c2246c65df5a", "Kemeja lengan pendek bermotif garis tangan untuk acara santai."],
        [40, "Blus Polkadot Anak", "Kids", "Atasan", 179000, 150, ["2Y", "4Y", "6Y"], { Abu: [4, 5, 3], Pink: [3, 2, 0] }, "1518831959646-742c3a14ebf7", "Blus polkadot lengan panjang dengan potongan mengembang."],
        [41, "Dress Unicorn Anak", "Kids", "Dress", 299000, 250, ["2Y", "4Y", "6Y", "8Y"], { Biru: [2, 4, 3, 1] }, "1759313560255-0458c8f4e615", "Dress tulle bergradasi dengan gambar unicorn dan lengan panjang."],
        [42, "Dress Katun Kuning", "Kids", "Dress", 259000, 220, ["2Y", "4Y", "6Y", "8Y"], { Kuning: [3, 5, 4, 2], Putih: [2, 3, 0, 1] }, "1611003967145-fb3960072424", "Dress katun ringan berkancing kayu untuk hari yang cerah."],
        [43, "Dress Rumbai Merah", "Kids", "Dress", 289000, 260, ["4Y", "6Y", "8Y"], { Merah: [0, 0, 0] }, "1578897367107-2828e351c8a8", "Dress merah berlengan panjang dengan rumbai bertingkat untuk pesta."],
        [44, "Dress Renda Ivory", "Kids", "Dress", 329000, 240, ["2Y", "4Y", "6Y"], { Ivory: [1, 2, 1] }, "1684244160171-97f5dac39204", "Dress ivory dengan detail renda dan pita pinggang."],
        [45, "Jaket Teddy Anak", "Kids", "Outer", 349000, 400, ["2Y", "4Y", "6Y", "8Y"], { Krem: [3, 4, 4, 2], Biru: [2, 0, 1, 0] }, "1768383235583-99e9d8c836b0", "Jaket teddy lembut dengan bordir lucu di bagian dada."],
        [46, "Jaket Denim Anak", "Kids", "Outer", 379000, 450, ["2Y", "4Y", "6Y", "8Y"], { Denim: [2, 5, 4, 3] }, "1606841466616-795c2c8dec72", "Jaket denim ringan yang cukup lentur untuk bermain."],
        [47, "Jaket Fleece Kancing Anak", "Kids", "Outer", 359000, 420, ["4Y", "6Y", "8Y"], { Abu: [4, 3, 2], Navy: [2, 3, 1] }, "1529598993581-b025f3f79f9c", "Jaket fleece berkancing dengan dua saku hangat."],
        [48, "Jaket Puffer Anak", "Kids", "Outer", 429000, 480, ["2Y", "4Y", "6Y", "8Y"], { Toska: [1, 3, 2, 0], Hitam: [2, 2, 3, 1] }, "1695263747144-a52aa3739d62", "Jaket puffer ringan dengan isian sintetis yang hangat."],
        [49, "Celana Denim Anak", "Kids", "Bawahan", 229000, 300, ["2Y", "4Y", "6Y", "8Y"], { Denim: [4, 6, 5, 3], Hitam: [2, 3, 2, 0] }, "1666379685315-e51efcf30544", "Celana denim berpinggang elastis yang mudah dipakai sendiri."],
        [50, "Topi Pantai Anak", "Kids", "Aksesori", 159000, 100, ["One Size"], { Krem: [6] }, "1554342321-0776d282ceac", "Topi bertepi lebar yang melindungi wajah anak dari matahari."]
    ].map(([id, name, gender, category, price, weight, sizes, stocks, photo, desc]) => ({
        id, name, gender, category, price, weight, image: PHOTO(photo), desc,
        variants: Object.entries(stocks).map(([color, list]) => ({ color, sizes: sizes.map((size, i) => ({ size, stock: list[i] })) }))
    }));

    const SEED_VOUCHERS = [{ code: "HUTRI81", percent: 17, minSpend: 0, active: true }];

    // [id, hari lalu, nama, telepon, alamat, kota, kode pos, kurir (urutan di estimateShipping), pembayaran, status, item [productId, warna, ukuran, qty]]
    const SEED_ORDERS = [
        ["#VR-84920", 0, "Raka Pratama", "081234567890", "Jl. Senopati No. 12", "Jakarta Selatan", "12190", 1, "Transfer Bank / Virtual Account", "Diproses", [[1, "Camel", "L", 1]]],
        ["#VR-84919", 0, "Nadia Larasati", "081987654321", "Jl. Braga No. 45", "Bandung", "40111", 0, "E-Wallet (GoPay / OVO / QRIS)", UNPAID, [[2, "Cokelat", "M", 1], [3, "Ivory", "M", 1]]],
        ["#VR-84915", 1, "Dimas Wijaya", "085611223344", "Jl. Kemang Raya No. 8", "Jakarta Selatan", "12730", 2, "Transfer Bank / Virtual Account", "Dikirim", [[7, "Merah", "One Size", 1]]],
        ["#VR-84910", 2, "Clara Sutanto", "081344556677", "Jl. Darmo Permai No. 21", "Surabaya", "60226", 0, "COD (Bayar di Tempat)", "Selesai", [[5, "Oatmeal", "S", 2]]],
        ["#VR-84904", 3, "Bagas Adi", "087855667788", "Jl. Malioboro No. 10", "Yogyakarta", "55271", 1, "E-Wallet (GoPay / OVO / QRIS)", "Selesai", [[6, "Hitam", "M", 1], [8, "Emas", "One Size", 1]]],
        ["#VR-84898", 4, "Sinta Maharani", "081255566677", "Jl. Pandanaran No. 30", "Semarang", "50134", 0, "Transfer Bank / Virtual Account", "Selesai", [[3, "Ivory", "S", 2]]],
        ["#VR-84893", 5, "Yusuf Hidayat", "082133344455", "Jl. Gajah Mada No. 17", "Denpasar", "80111", 1, "Transfer Bank / Virtual Account", "Selesai", [[2, "Navy", "L", 1], [4, "Krem", "M", 1]]],
        ["#VR-84887", 6, "Maya Kusuma", "085799988877", "Jl. Diponegoro No. 5", "Medan", "20152", 0, "E-Wallet (GoPay / OVO / QRIS)", "Selesai", [[8, "Hitam", "One Size", 1], [6, "Champagne", "S", 1]]]
    ];

    const SEED_SETTINGS = {
        storeName: "VÉRA Studio",
        whatsapp: "081298765432",
        email: "admin@verastudio.id",
        rates: { reguler: 15000, ekspres: 30000, instan: 45000 }
    };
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

    function seed(now) {
        const orders = SEED_ORDERS.map(([id, daysAgo, customer, phone, address, city, postalCode, courierIndex, payment, status, items], i) => {
            const date = new Date(now);
            date.setDate(date.getDate() - daysAgo);
            date.setMinutes(date.getMinutes() - 20 * (i + 1));
            const products = items.map(([productId]) => SEED_PRODUCTS.find(p => p.id === productId));
            const weight = items.reduce((sum, item, n) => sum + products[n].weight * item[3], 0);
            const option = estimateShipping(SEED_SETTINGS.rates, postalCode, weight)[courierIndex];
            return {
                id, sample: true, createdAt: date.toISOString(), customer, phone,
                email: customer.toLowerCase().replace(" ", ".") + "@example.com",
                address, city, postalCode,
                courier: option.courier, eta: option.eta, shipping: option.price,
                payment, status,
                items: items.map(([productId, color, size, qty], n) => ({ productId, name: products[n].name, color, size, qty, price: products[n].price }))
            };
        });
        return { products: SEED_PRODUCTS, orders, vouchers: SEED_VOUCHERS, settings: SEED_SETTINGS, sampledAt: now.toISOString() };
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
        return Boolean(state && Array.isArray(state.products) && Array.isArray(state.orders) && Array.isArray(state.vouchers) && state.settings && state.settings.rates);
    }

    function formatRp(num) {
        return "Rp " + Number(num).toLocaleString("id-ID");
    }

    const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, c => ENTITIES[c]);
    }

    // ----- Produk: 3 layer, produk > varian (warna) > size -----
    const skusOf = product => product.variants.flatMap(v => v.sizes.map(s => ({ color: v.color, size: s.size, stock: s.stock })));
    const sizesOf = product => [...new Set(skusOf(product).map(s => s.size))];
    const stockOf = variant => variant.sizes.reduce((sum, s) => sum + s.stock, 0);
    const totalStock = product => product.variants.reduce((sum, v) => sum + stockOf(v), 0);
    const findSize = (product, color, size) => product.variants.find(v => v.color === color)?.sizes.find(s => s.size === size);

    // Data pengunjung lama masih datar: [{ color, size, stock }].
    function nestVariants(variants) {
        if (variants.every(v => v.sizes)) return variants;
        return [...new Set(variants.map(v => v.color))].map(color => ({
            color,
            sizes: variants.filter(v => v.color === color).map(({ size, stock }) => ({ size, stock }))
        }));
    }

    // Produk terlaris dari pesanan yang sudah dibayar; yang stoknya habis dilewati.
    function topProducts(state, count) {
        const sold = new Map();
        state.orders.filter(o => o.status !== UNPAID).forEach(o => o.items.forEach(it => {
            sold.set(it.productId, (sold.get(it.productId) || 0) + it.qty);
        }));
        return state.products
            .filter(p => totalStock(p) > 0)
            .sort((a, b) => (sold.get(b.id) || 0) - (sold.get(a.id) || 0))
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
            pendingCount: state.orders.filter(o => o.status === UNPAID || o.status === "Diproses").length,
            productCount: state.products.length,
            lowStockCount: state.products.filter(p => totalStock(p) > 0 && totalStock(p) < 5).length,
            soldOutCount: state.products.filter(p => totalStock(p) === 0).length,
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
            if (isValid(state)) {
                state.products.forEach(p => { p.variants = nestVariants(p.variants); });
                return state;
            }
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
            // false jika foto membuat penyimpanan penuh; data yang tersimpan tidak berubah.
            saveProduct(product) {
                const state = read();
                const index = state.products.findIndex(p => p.id === product.id);
                if (index !== -1) state.products[index] = product;
                else state.products.unshift({ ...product, id: product.id || Math.max(0, ...state.products.map(p => p.id)) + 1 });
                const json = JSON.stringify(state);
                if (json.length > MAX_SIZE) return false;
                try {
                    if (!detached) storage.setItem(KEY, json);
                } catch {
                    return false;
                }
                memory = json;
                return true;
            },
            deleteProduct(id) {
                update(state => { state.products = state.products.filter(p => p.id !== id); });
            },
            setStock(id, color, size, stock) {
                update(state => {
                    const product = state.products.find(p => p.id === id);
                    const variant = product && findSize(product, color, size);
                    if (variant) variant.stock = stock;
                });
            },
            saveVoucher(voucher) {
                update(state => {
                    const saved = { ...voucher, code: cleanCode(voucher.code) };
                    const index = state.vouchers.findIndex(v => v.code === saved.code);
                    if (index !== -1) state.vouchers[index] = saved;
                    else state.vouchers.unshift(saved);
                });
            },
            deleteVoucher(code) {
                update(state => { state.vouchers = state.vouchers.filter(v => v.code !== code); });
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
            placeOrder({ customer, cart, shipping, payment, voucher = null }) {
                const state = read();
                const checked = reconcileCart(cart, state.products);
                if (!checked.cart.length && !checked.notices.length) checked.notices.push("Keranjang masih kosong.");
                // voucher berisi kode dan potongan yang dilihat pembeli; keduanya harus masih sama.
                if (voucher) {
                    const current = checkVoucher(state.vouchers, voucher.code, subtotalOf(checked.cart));
                    if (!current.ok) checked.notices.push(current.error);
                    else if (current.discount !== voucher.discount) checked.notices.push(`Potongan voucher ${current.code} berubah.`);
                }
                if (checked.notices.length) return { ok: false, ...checked };

                let id;
                do id = "#VR-" + Math.floor(10000 + Math.random() * 90000);
                while (state.orders.some(o => o.id === id));

                const order = {
                    id, createdAt: now().toISOString(),
                    customer: customer.name, phone: customer.phone, email: customer.email,
                    address: customer.address, city: customer.city, postalCode: customer.postalCode,
                    courier: shipping.courier, eta: shipping.eta, shipping: shipping.price,
                    ...(voucher && { voucher: cleanCode(voucher.code), discount: voucher.discount }),
                    payment, status: payment.startsWith("COD") ? "Diproses" : UNPAID,
                    items: checked.cart.map(it => ({ productId: it.id, name: it.name, color: it.color, size: it.size, qty: it.qty, price: it.price }))
                };
                order.items.forEach(it => { findSize(state.products.find(p => p.id === it.productId), it.color, it.size).stock -= it.qty; });
                state.orders.unshift(order);
                write(state);
                return { ok: true, order };
            },
            reset() {
                write(seed(now()));
            }
        };
    }

    globalThis.VeraStore = { KEY, createStore, browserStorage, formatRp, escapeHtml, sizeLabel, skusOf, sizesOf, stockOf, totalStock, findSize, topProducts, checkVoucher, estimateShipping, subtotalOf, orderTotal, reconcileCart, summarize };
})();
