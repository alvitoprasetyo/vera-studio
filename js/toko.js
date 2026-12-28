// Perilaku toko bersama untuk index.html dan katalog.html.
(function () {
    const { createStore, formatRp, escapeHtml, genderLabel, sizeLabel, skusOf, sizesOf, stockOf, totalStock, findSize, topProducts, checkVoucher, estimateShipping, subtotalOf, orderTotal, reconcileCart } = VeraStore;
    // Quick View, keranjang, checkout, dan toast dipakai index.html dan katalog.html.
    document.body.insertAdjacentHTML("beforeend", `
    <!-- ==================== 4. QUICK VIEW MODAL ==================== -->
    <div id="quickview-modal" role="dialog" aria-modal="true" aria-labelledby="qv-title" tabindex="-1" class="outline-none fixed inset-0 z-50 hidden items-center justify-center p-4">
        <div id="qv-backdrop" class="absolute inset-0 bg-black/55 backdrop-blur-sm"></div>
        <div class="relative z-10 bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl grid grid-cols-1 md:grid-cols-2 fade-in">
            <button id="qv-close-btn" class="absolute top-3 right-3 z-20 w-11 h-11 flex items-center justify-center bg-white/90 rounded-full hover:bg-vera-ink hover:text-white transition" aria-label="Tutup">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18"></path>
                </svg>
            </button>
            <div class="bg-vera-stone aspect-[3/4] md:aspect-auto">
                <img id="qv-img" width="600" height="800" alt="" class="w-full h-full object-cover">
            </div>
            <div class="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                    <p id="qv-category" class="text-xs text-vera-muted mb-2"></p>
                    <h2 id="qv-title" class="font-serif text-2xl mb-2"></h2>
                    <p id="qv-price" class="text-lg font-medium mb-4"></p>
                    <p id="qv-desc" class="text-sm text-vera-muted font-light leading-relaxed mb-6"></p>

                    <div class="mb-5">
                        <p class="text-xs font-medium mb-2.5">1. Pilih Varian</p>
                        <div id="qv-colors" role="group" aria-label="Pilih varian" class="flex flex-wrap gap-2"></div>
                    </div>
                    <div id="qv-size-step" class="mb-6">
                        <p class="text-xs font-medium mb-2.5">2. Pilih Ukuran <span id="qv-size-of" class="text-vera-muted"></span></p>
                        <div id="qv-sizes" role="group" aria-label="Pilih ukuran" class="flex flex-wrap gap-2"></div>
                    </div>
                    <p id="qv-stock" role="status" class="mb-6 text-xs text-vera-muted"></p>
                </div>
                <button id="qv-add-btn" class="w-full py-3.5 bg-vera-ink text-white text-xs uppercase tracking-[0.12em] font-medium rounded-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                    Tambah ke Keranjang
                </button>
            </div>
        </div>
    </div>

    <!-- ==================== 5. SLIDE-OVER SHOPPING CART DRAWER ==================== -->
    <div id="cart-backdrop" data-backdrop class="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm hidden transition-opacity"></div>
    <aside id="cart-drawer" data-drawer inert role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1" class="outline-none fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white transform translate-x-full transition-transform duration-300 flex flex-col">
        <div class="px-6 py-5 border-b border-vera-line flex items-center justify-between">
            <div>
                <h2 id="cart-title" class="font-serif text-xl">Keranjang Belanja</h2>
                <p id="cart-count-text" class="text-xs text-vera-muted">0 item</p>
            </div>
            <button id="close-cart-btn" class="w-11 h-11 flex items-center justify-center hover:bg-vera-stone rounded-full transition" aria-label="Tutup Keranjang">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18"></path>
                </svg>
            </button>
        </div>

        <div id="cart-items-list" class="flex-1 overflow-y-auto px-6 py-6 space-y-5"></div>

        <div class="p-6 border-t border-vera-line bg-[#faf9f7]">
            <p id="cart-notice" data-notice role="status" class="hidden mb-4 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-sm px-3.5 py-2.5"></p>
            <div class="flex justify-between items-center mb-5">
                <span class="text-sm font-semibold">Subtotal</span>
                <span id="cart-subtotal" class="font-serif text-xl font-medium">Rp 0</span>
            </div>
            <button id="proceed-checkout-btn" class="w-full py-4 bg-vera-ink text-white text-xs uppercase tracking-[0.12em] font-medium rounded-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                Lanjut ke Checkout
            </button>
        </div>
    </aside>

    <!-- ==================== 6 & 7. INTERACTIVE 2-COLUMN CHECKOUT MODAL ==================== -->
    <div id="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" tabindex="-1" class="outline-none fixed inset-0 z-[60] hidden items-center justify-center p-3 sm:p-6">
        <div id="checkout-backdrop" class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        <div class="relative z-10 bg-white w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden rounded-sm shadow-2xl fade-in">
            <!-- Header (Fixed at top of modal) -->
            <div class="flex-shrink-0 bg-white border-b border-vera-line px-6 py-4 flex items-center justify-between">
                <h2 id="checkout-title" class="font-serif text-xl sm:text-2xl">Checkout Pesanan</h2>
                <button id="close-checkout-btn" class="w-11 h-11 flex items-center justify-center hover:bg-vera-stone rounded-full transition" aria-label="Tutup Checkout">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18"></path>
                    </svg>
                </button>
            </div>

            <!-- CHECKOUT FORM VIEW (2 COLUMNS WITH INDEPENDENT SCROLL ON DESKTOP) -->
            <form id="checkout-form" class="flex-1 min-h-0 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-12">
                <!-- Left Column: Customer Info, Courier, Payment (Scrolls independently on desktop) -->
                <div class="md:col-span-7 p-6 sm:p-8 space-y-8 border-b md:border-b-0 md:border-r border-vera-line md:overflow-y-auto md:max-h-[calc(90vh-73px)]">
                    <!-- Recipient Details -->
                    <div>
                        <h3 class="text-sm font-semibold mb-4">1. Data Penerima</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div class="sm:col-span-2">
                                <label for="co-name" class="block text-xs text-vera-muted mb-1">Nama Lengkap *</label>
                                <input id="co-name" type="text" required placeholder="Contoh: Raka Pratama" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink">
                            </div>
                            <div>
                                <label for="co-phone" class="block text-xs text-vera-muted mb-1">Nomor WhatsApp *</label>
                                <input id="co-phone" type="tel" required placeholder="081234567890" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink">
                            </div>
                            <div>
                                <label for="co-email" class="block text-xs text-vera-muted mb-1">Email *</label>
                                <input id="co-email" type="email" required placeholder="nama@email.com" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink">
                            </div>
                            <div class="sm:col-span-2">
                                <label for="co-address" class="block text-xs text-vera-muted mb-1">Alamat Lengkap *</label>
                                <textarea id="co-address" rows="2" required placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink"></textarea>
                            </div>
                            <div>
                                <label for="co-city" class="block text-xs text-vera-muted mb-1">Kota *</label>
                                <input id="co-city" type="text" required placeholder="Jakarta Selatan" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink">
                            </div>
                            <div>
                                <label for="co-postal" class="block text-xs text-vera-muted mb-1">Kode Pos *</label>
                                <input id="co-postal" type="text" inputmode="numeric" autocomplete="postal-code" required pattern="[0-9]{5}" maxlength="5" title="Kode pos terdiri dari 5 angka" placeholder="12120" class="w-full border border-vera-line rounded-sm px-3.5 py-3 text-sm focus:outline-none focus:border-vera-ink">
                            </div>
                        </div>
                    </div>

                    <!-- Courier Radio Cards -->
                    <div>
                        <h3 class="text-sm font-semibold mb-4">2. Pilih Kurir Pengiriman</h3>
                        <p id="shipping-status" aria-live="polite" class="text-xs text-vera-muted mb-3"></p>
                        <div id="shipping-options" class="grid grid-cols-1 sm:grid-cols-3 gap-3"></div>
                    </div>

                    <!-- Payment Method Radio Cards -->
                    <div>
                        <h3 class="text-sm font-semibold mb-4">3. Metode Pembayaran</h3>
                        <div class="space-y-2.5">
                            <label class="border border-vera-line rounded-sm p-3.5 cursor-pointer hover:border-vera-ink transition flex items-center justify-between has-[:checked]:border-vera-ink has-[:checked]:bg-vera-stone">
                                <div class="flex items-center gap-3">
                                    <input type="radio" name="payment" value="Transfer Bank / Virtual Account" checked class="accent-[#1a1a1a]">
                                    <span class="text-xs font-medium">Transfer Bank / Virtual Account (BCA, Mandiri, BNI)</span>
                                </div>
                            </label>
                            <label class="border border-vera-line rounded-sm p-3.5 cursor-pointer hover:border-vera-ink transition flex items-center justify-between has-[:checked]:border-vera-ink has-[:checked]:bg-vera-stone">
                                <div class="flex items-center gap-3">
                                    <input type="radio" name="payment" value="E-Wallet (GoPay / OVO / QRIS)" class="accent-[#1a1a1a]">
                                    <span class="text-xs font-medium">E-Wallet (GoPay / OVO / QRIS)</span>
                                </div>
                            </label>
                            <label class="border border-vera-line rounded-sm p-3.5 cursor-pointer hover:border-vera-ink transition flex items-center justify-between has-[:checked]:border-vera-ink has-[:checked]:bg-vera-stone">
                                <div class="flex items-center gap-3">
                                    <input type="radio" name="payment" value="COD (Bayar di Tempat)" class="accent-[#1a1a1a]">
                                    <span class="text-xs font-medium">COD (Bayar di Tempat)</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Order Summary (Stays fixed/sticky on desktop) -->
                <div class="md:col-span-5 p-6 sm:p-8 bg-[#faf9f7] flex flex-col md:h-[calc(90vh-73px)] md:overflow-y-auto">
                    <h3 class="flex-shrink-0 text-sm font-semibold mb-4">Ringkasan Pesanan</h3>
                    <div id="checkout-items-summary" class="flex-1 min-h-0 md:min-h-[5rem] overflow-y-auto space-y-4 pr-1 mb-4"></div>

                    <div class="flex-shrink-0 border-t border-vera-line py-4">
                        <label for="co-voucher" class="block text-xs text-vera-muted mb-1">Kode Voucher</label>
                        <div class="flex gap-2">
                            <input id="co-voucher" type="text" autocomplete="off" maxlength="20" placeholder="Masukkan kode" class="flex-1 min-w-0 bg-white border border-vera-line rounded-sm px-3.5 py-3 text-sm uppercase placeholder:normal-case focus:outline-none focus:border-vera-ink">
                            <button type="button" id="co-voucher-btn" class="px-5 py-2.5 border border-vera-ink rounded-sm text-xs uppercase tracking-[0.12em] hover:bg-vera-ink hover:text-white transition">Pakai</button>
                        </div>
                        <p id="co-voucher-status" role="status" class="mt-2 text-xs empty:hidden"></p>
                        <div id="co-voucher-list" class="mt-2 flex flex-wrap gap-2 empty:hidden"></div>
                    </div>

                    <div class="flex-shrink-0 border-t border-vera-line pt-4 space-y-2.5 text-sm">
                        <div class="flex justify-between text-vera-muted">
                            <span>Subtotal</span>
                            <span id="co-subtotal">Rp 0</span>
                        </div>
                        <div id="co-discount-row" class="hidden flex justify-between text-emerald-700">
                            <span id="co-discount-label"></span>
                            <span id="co-discount"></span>
                        </div>
                        <div class="flex justify-between text-vera-muted">
                            <span>Ongkos Kirim</span>
                            <span id="co-shipping">Rp 15.000</span>
                        </div>
                        <div class="flex justify-between font-semibold text-base pt-3 border-t border-vera-line">
                            <span>Total Pembayaran</span>
                            <span id="co-total" class="font-serif text-xl">Rp 0</span>
                        </div>
                    </div>

                    <p id="checkout-notice" data-notice role="status" class="hidden flex-shrink-0 mt-4 max-h-24 overflow-y-auto text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-sm px-3.5 py-2.5"></p>
                    <p class="flex-shrink-0 mt-4 text-xs text-vera-muted">Toko ini demo: tidak ada barang yang dikirim atau uang yang ditagih. Data yang kamu isi tersimpan di server dan bisa dilihat pengunjung lain lewat akun admin contoh, jadi jangan pakai data asli. <a href="privasi.html" target="_blank" class="text-vera-ink underline underline-offset-4">Privasi dan Syarat</a></p>
                    <button id="checkout-submit-btn" type="submit" class="flex-shrink-0 mt-6 w-full py-4 bg-vera-ink text-white text-xs uppercase tracking-[0.12em] font-medium rounded-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        Konfirmasi &amp; Bayar
                    </button>
                </div>
            </form>

            <!-- ORDER SUCCESS VIEW -->
            <div id="checkout-success-view" class="hidden p-8 sm:p-14 text-center max-w-xl mx-auto overflow-y-auto">
                <div class="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"></path>
                    </svg>
                </div>
                <p class="text-xs text-vera-muted mb-2">Pesanan Berhasil</p>
                <h2 class="font-serif text-3xl mb-3">Terima Kasih Telah Berbelanja</h2>
                <p id="success-note" class="text-sm text-vera-muted font-light mb-8"></p>

                <div class="bg-[#faf9f7] border border-vera-line rounded-sm p-6 text-left text-xs space-y-3 mb-8">
                    <div class="flex justify-between">
                        <span class="text-vera-muted">Nomor Pesanan</span>
                        <span id="success-order-id" class="font-mono font-semibold text-vera-ink">#VR-84920</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-vera-muted">Estimasi Tiba</span>
                        <span id="success-eta" class="font-medium">-</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-vera-muted">Penerima</span>
                        <span id="success-recipient" class="font-medium text-right">-</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-vera-muted">Metode Pembayaran</span>
                        <span id="success-payment" class="font-medium text-right">-</span>
                    </div>
                    <div class="pt-3 border-t border-vera-line">
                        <p class="text-xs text-vera-muted mb-2">Item Pesanan</p>
                        <div id="success-items-list" class="space-y-1.5"></div>
                    </div>
                    <div id="success-discount-row" class="flex justify-between text-emerald-700">
                        <span id="success-discount-label"></span>
                        <span id="success-discount" class="font-medium"></span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-vera-muted">Ongkos Kirim</span>
                        <span id="success-shipping" class="font-medium"></span>
                    </div>
                    <div class="flex justify-between pt-3 border-t border-vera-line text-sm">
                        <span class="font-semibold">Total Pembayaran</span>
                        <span id="success-total" class="font-serif font-semibold">Rp 0</span>
                    </div>
                </div>

                <button id="back-to-shop-btn" class="w-full py-4 bg-vera-ink text-white text-xs uppercase tracking-[0.12em] font-medium rounded-sm hover:opacity-90 transition">
                    Kembali Belanja
                </button>
                <a id="success-track" href="pesanan.html" class="inline-block mt-5 text-xs text-vera-muted underline underline-offset-4 hover:text-vera-ink">Pantau pesanan ini</a>
            </div>
        </div>
    </div>

    <!-- ==================== 9. TOAST NOTIFICATION ==================== -->
    <div id="toast" role="status" class="max-w-[calc(100vw-2rem)] w-max fixed bottom-40 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-vera-ink text-white px-6 py-3 rounded-full text-xs tracking-wide shadow-xl opacity-0 pointer-events-none transition-all duration-300 flex items-center gap-2">
        <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"></path>
        </svg>
        <span id="toast-message">Berhasil ditambahkan</span>
    </div>
    `);

    const store = createStore(VeraDb);
    const $ = id => document.getElementById(id);
    const IMG_FALLBACK = `onerror="this.onerror=null;this.src='https://placehold.co/600x800/e6e2dc/1a1a1a?text=VERA'"`;

    let state = store.getState();
    let loaded = false;
    let account = null;
    // Terisi selama hasil checkout belum pasti; percobaan ulang dengan isi yang sama memakai id yang sama.
    let pendingOrder = null;
    let submitting = false;
    const isCatalog = Boolean($("sort-select"));
    const filters = { gender: "Semua", category: "Semua" };
    const CART_KEY = "vera-cart-v2";
    let cart = readCart();
    let currentQVId = null;
    let shippingOptions = [];
    let selectedShipping = 0;
    let chosenCourier = null;
    let notices = [];
    let shippingKey = null;
    let shippingRequest = null;
    let usingFallback = false;
    let voucherCode = null;
    // Pilihan di Quick View: size baru muncul setelah varian (color) dipilih.
    let picked = { color: null, size: null };

    // Per tab, supaya isi tas tetap ada setelah membuka profil atau login.
    function readCart() {
        try {
            const saved = JSON.parse(sessionStorage.getItem(CART_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    }

    function saveCart() {
        try {
            sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch {
            // Penyimpanan diblokir: isi tas hanya ada di memori.
        }
    }

    function findProduct(id) {
        return state.products.find(p => p.id === id);
    }

    // Varian atau size yang habis tetap terlihat, tetapi dicoret dan tidak bisa dipilih.
    function pills(attribute, options, selected) {
        return options.map(({ value, stock }) => `
            <button type="button" ${attribute}="${escapeHtml(value)}" aria-pressed="${value === selected}" ${stock > 0 ? "" : 'disabled title="Stok habis"'} class="min-w-[2.75rem] px-3 min-h-[2.75rem] text-xs font-medium rounded-sm border transition ${
                value === selected ? "bg-vera-ink text-white border-vera-ink" : "bg-white text-vera-muted border-vera-line hover:border-vera-ink hover:text-vera-ink"
            } disabled:line-through disabled:opacity-40 disabled:pointer-events-none">${escapeHtml(value)}</button>
        `).join("");
    }

    // Membuang pilihan yang hilang atau habis, dan mengisi langkah yang pilihannya cuma satu.
    function checkPicked(product) {
        const only = list => list.length === 1 ? list[0] : null;
        const variant = product.variants.find(v => v.color === picked.color) || only(product.variants);
        if (!variant || stockOf(variant) <= 0) {
            picked = { color: null, size: null };
            return;
        }
        const size = variant.sizes.find(s => s.size === picked.size) || only(variant.sizes);
        picked = { color: variant.color, size: size && size.stock > 0 ? size.size : null };
    }

    let toastTimer = null;
    function showToast(msg) {
        const toast = $("toast");
        $("toast-message").textContent = msg;
        toast.classList.remove("opacity-0");
        toast.classList.add("opacity-100");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(hideToast, 2600);
    }
    function hideToast() {
        $("toast").classList.add("opacity-0");
        $("toast").classList.remove("opacity-100");
    }

    // Tetap tampil sampai pengunjung bertindak; perubahan biasanya datang saat tab ini di belakang.
    function setNotices(list) {
        notices = [...new Set(list)];
        document.querySelectorAll("[data-notice]").forEach(el => {
            el.textContent = notices.join(" ");
            el.classList.toggle("hidden", notices.length === 0);
        });
    }

    function renderStoreName() {
        const name = state.settings.storeName;
        const [first, ...rest] = name.split(" ");
        $("brand-main").textContent = first;
        $("brand-rest").textContent = rest.join(" ");
        document.querySelectorAll("[data-store-name]").forEach(el => { el.textContent = name; });
        document.title = isCatalog ? `Katalog | ${name}` : `${name} | Fashion Minimalis Modern`;
    }

    function catalogProducts() {
        const query = $("search-input").value.trim().toLowerCase();
        const sortOrder = $("sort-select").value;
        const list = state.products.filter(p =>
            (filters.gender === "Semua" || p.gender === filters.gender) &&
            (filters.category === "Semua" || p.category === filters.category) &&
            [p.name, p.category, p.gender, genderLabel(p.gender), VeraLang.en(p.name), VeraLang.en(p.category)].some(text => text.toLowerCase().includes(query)));

        if (sortOrder === "newest") list.sort((a, b) => b.id - a.id);
        if (sortOrder === "price-asc") list.sort((a, b) => a.price - b.price);
        if (sortOrder === "price-desc") list.sort((a, b) => b.price - a.price);
        // Stok habis selalu paling bawah; urutan di atas tetap berlaku di tiap kelompok.
        list.sort((a, b) => (totalStock(a) <= 0) - (totalStock(b) <= 0));

        $("product-count").textContent = `Menampilkan ${list.length} produk`;
        $("empty-state").classList.toggle("hidden", list.length > 0);
        return list;
    }

    function renderProducts() {
        if (!loaded) return;
        const list = isCatalog ? catalogProducts() : topProducts(state, 8);
        VeraDialog.keepFocus(() => {
            $("product-grid").innerHTML = list.map(p => {
                const soldOut = totalStock(p) <= 0;
                return `
                <article class="product-card flex flex-col min-w-0">
                    <div class="relative aspect-[3/4] bg-vera-stone overflow-hidden rounded-sm mb-4 cursor-pointer" data-qv="${p.id}">
                        <img src="${escapeHtml(p.image)}" ${IMG_FALLBACK} loading="lazy" width="600" height="800" alt="${escapeHtml(p.name)}" class="product-img w-full h-full object-cover ${soldOut ? "opacity-60" : ""}">
                        ${soldOut ? '<span class="absolute top-3 left-3 bg-white/90 text-vera-ink text-xs px-2.5 py-1 rounded-sm">Stok habis</span>' : ""}
                    </div>
                    <p class="text-xs text-vera-muted mb-1">${escapeHtml(genderLabel(p.gender))} &middot; ${escapeHtml(p.category)}</p>
                    <h3 class="font-serif text-base mb-1 cursor-pointer hover:underline break-words" data-qv="${p.id}">${escapeHtml(p.name)}</h3>
                    <p class="text-sm font-medium mb-1">${formatRp(p.price)}</p>
                    <p class="text-xs text-vera-muted mb-3">${p.variants.length} varian &middot; ${escapeHtml(sizeLabel(sizesOf(p)))}</p>
                    <button type="button" data-qv="${p.id}" ${soldOut ? "disabled" : ""} aria-label="${soldOut ? "Stok habis," : "Pilih varian"} ${escapeHtml(p.name)}" class="disabled:opacity-40 disabled:pointer-events-none mt-auto min-h-[2.75rem] border border-vera-ink text-xs uppercase tracking-[0.12em] hover:bg-vera-ink hover:text-white transition rounded-sm">${soldOut ? "Stok Habis" : "Pilih Varian"}</button>
                </article>
                `;
            }).join("");
        });
    }

    $("product-grid").addEventListener("click", (e) => {
        const qvBtn = e.target.closest("[data-qv]");
        if (qvBtn) openQuickView(Number(qvBtn.dataset.qv));
    });

    // Filter gender dan kategori
    function setFilter(group, value) {
        filters[group] = value;
        document.querySelectorAll(`[data-filter="${group}"]`).forEach(btn => {
            const active = btn.dataset.value === value;
            btn.setAttribute("aria-pressed", active);
            ["bg-vera-ink", "text-white"].forEach(c => btn.classList.toggle(c, active));
            ["border", "border-vera-line", "text-vera-muted", "hover:border-vera-ink", "hover:text-vera-ink"].forEach(c => btn.classList.toggle(c, !active));
        });
        renderProducts();
    }
    if (isCatalog) {
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.addEventListener("click", () => setFilter(btn.dataset.filter, btn.dataset.value));
        });
        $("sort-select").addEventListener("change", renderProducts);
        $("search-input").addEventListener("input", renderProducts);
        // Di halaman lain form ini membuka katalog.html?q=...
        $("search-form").addEventListener("submit", e => e.preventDefault());
        $("reset-filters-btn").addEventListener("click", () => {
            $("search-input").value = "";
            setFilter("gender", "Semua");
            setFilter("category", "Semua");
        });
        const query = new URLSearchParams(location.search).get("q");
        if (query) {
            $("search-input").value = query;
            $("search-bar-container").classList.remove("hidden");
        }
    }

    $("search-toggle-btn").addEventListener("click", () => {
        const bar = $("search-bar-container");
        bar.classList.toggle("hidden");
        if (!bar.classList.contains("hidden")) $("search-input").focus();
    });

    $("search-close-btn").addEventListener("click", () => {
        $("search-bar-container").classList.add("hidden");
    });

    // Menu HP
    const menuBtn = $("menu-btn");
    const isMenuOpen = () => menuBtn.getAttribute("aria-expanded") === "true";
    function setMenu(open) {
        $("mobile-menu").classList.toggle("hidden", !open);
        menuBtn.setAttribute("aria-expanded", open);
    }
    menuBtn.addEventListener("click", () => setMenu(!isMenuOpen()));
    $("mobile-menu").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape" || !isMenuOpen()) return;
        setMenu(false);
        menuBtn.focus();
    });

    // Quick View Modal
    const qvModal = $("quickview-modal");
    function openQuickView(id) {
        if (!findProduct(id)) return;
        currentQVId = id;
        picked = { color: null, size: null };
        renderQuickView();
        qvModal.classList.replace("hidden", "flex");
        VeraDialog.open(qvModal, closeQuickView);
    }

    function renderQuickView() {
        const p = findProduct(currentQVId);
        const img = $("qv-img");
        if (img.dataset.src !== p.image) {
            img.dataset.src = p.image;
            img.onerror = () => { img.onerror = null; img.src = "https://placehold.co/600x800/e6e2dc/1a1a1a?text=VERA"; };
            img.src = p.image;
        }
        img.alt = p.name;
        $("qv-category").textContent = `${genderLabel(p.gender)} · ${p.category}`;
        $("qv-title").textContent = p.name;
        $("qv-price").textContent = formatRp(p.price);
        $("qv-desc").textContent = p.desc;
        checkPicked(p);
        const { color, size } = picked;
        const variant = p.variants.find(v => v.color === color);
        const soldOut = totalStock(p) <= 0;
        $("qv-add-btn").disabled = !size;
        $("qv-add-btn").textContent = soldOut ? "Stok habis" : !color ? "Pilih varian dulu" : !size ? "Pilih ukuran dulu" : "Tambah ke Keranjang";
        $("qv-stock").textContent = soldOut ? "Semua varian sedang habis." : size ? `Stok ${color}, ${size}: ${findSize(p, color, size).stock}` : "";
        $("qv-size-step").classList.toggle("hidden", !variant);
        $("qv-size-of").textContent = variant ? `untuk ${color}` : "";
        VeraDialog.keepFocus(() => {
            $("qv-colors").innerHTML = pills("data-qv-color", p.variants.map(v => ({ value: v.color, stock: stockOf(v) })), color);
            $("qv-sizes").innerHTML = variant ? pills("data-qv-size", variant.sizes.map(s => ({ value: s.size, stock: s.stock })), size) : "";
        });
    }

    qvModal.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-qv-color], [data-qv-size]");
        if (!pill) return;
        const { qvColor, qvSize } = pill.dataset;
        picked = qvColor !== undefined ? { color: qvColor, size: null } : { ...picked, size: qvSize };
        renderQuickView();
    });

    $("qv-add-btn").addEventListener("click", () => {
        if (addToCart(currentQVId)) closeQuickView();
    });

    function closeQuickView() {
        currentQVId = null;
        qvModal.classList.replace("flex", "hidden");
        VeraDialog.close(qvModal);
    }
    $("qv-close-btn").addEventListener("click", closeQuickView);
    $("qv-backdrop").addEventListener("click", closeQuickView);

    // Cart Functions
    function hasStockFor(product, { color, size }) {
        const line = cart.find(item => item.id === product.id && item.color === color && item.size === size);
        const { stock } = findSize(product, color, size);
        if ((line ? line.qty : 0) < stock) return true;
        showToast(`Stok ${color}, ${size} tersisa ${stock}`);
        return false;
    }

    function addToCart(productId) {
        const p = findProduct(productId);
        if (!p) return false;
        const { color, size } = picked;
        if (!size || !hasStockFor(p, { color, size })) return false;
        const existing = cart.find(item => item.id === p.id && item.color === color && item.size === size);
        if (existing) existing.qty += 1;
        else cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, color, size, qty: 1 });
        setNotices([]);
        updateCartUI();
        showToast(`${p.name} (${color}, ${size}) ditambahkan ke keranjang`);
        return true;
    }

    const getSubtotal = () => subtotalOf(cart);

    function updateCartUI() {
        saveCart();
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        $("cart-badge").textContent = totalQty;
        $("cart-count-text").textContent = `${totalQty} item`;
        $("cart-subtotal").textContent = formatRp(getSubtotal());
        $("proceed-checkout-btn").disabled = !loaded || cart.length === 0;
        // Isi keranjang butuh data produk untuk menampilkan pilihan varian.
        if (!loaded) return;

        const list = $("cart-items-list");
        if (cart.length === 0) {
            list.innerHTML = `<div class="text-center py-16 text-vera-muted"><p class="font-serif text-lg mb-1">Keranjang kosong</p><p class="text-xs">Silakan pilih produk favorit Anda.</p></div>`;
            return;
        }
        VeraDialog.keepFocus(() => {
            list.innerHTML = cart.map((item, idx) => {
                const name = escapeHtml(item.name);
                const variantOptions = skusOf(findProduct(item.id)).map((v, i) => {
                    const current = v.color === item.color && v.size === item.size;
                    return `<option value="${i}" ${current ? "selected" : ""} ${v.stock > 0 || current ? "" : "disabled"}>${escapeHtml(v.color)}, ${escapeHtml(v.size)}${v.stock > 0 ? "" : " (habis)"}</option>`;
                }).join("");
                return `
                <div class="flex gap-4 pb-5 border-b border-vera-line">
                    <img src="${escapeHtml(item.image)}" ${IMG_FALLBACK} alt="" width="64" height="80" class="w-16 h-20 object-cover rounded-sm bg-vera-stone flex-shrink-0">
                    <div class="flex-1 min-w-0">
                        <div class="flex justify-between gap-2">
                            <h3 class="font-serif text-sm leading-snug min-w-0 break-words">${name}</h3>
                            <button data-remove="${idx}" aria-label="Hapus ${name}" class="self-start -mt-3 -mr-2 min-h-[2.75rem] min-w-[2.75rem] px-2 text-xs text-vera-muted hover:text-red-600">Hapus</button>
                        </div>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-xs text-vera-muted">Varian:</span>
                            <select data-cart-variant="${idx}" aria-label="Varian dan ukuran ${name}" class="min-w-0 min-h-[2.75rem] text-xs font-medium border border-vera-line rounded-sm px-2 bg-white focus:outline-none focus:border-vera-ink cursor-pointer">
                                ${variantOptions}
                            </select>
                        </div>
                        <div class="flex items-center justify-between mt-3">
                            <div class="flex items-center border border-vera-line rounded-sm">
                                <button data-dec="${idx}" aria-label="Kurangi ${name}" class="w-11 h-11 text-sm hover:bg-vera-stone">−</button>
                                <span class="px-2.5 py-1 text-xs">${item.qty}</span>
                                <button data-inc="${idx}" aria-label="Tambah ${name}" class="w-11 h-11 text-sm hover:bg-vera-stone">+</button>
                            </div>
                            <span class="text-xs font-semibold">${formatRp(item.price * item.qty)}</span>
                        </div>
                    </div>
                </div>
                `;
            }).join("");
        });
    }

    $("cart-items-list").addEventListener("change", (e) => {
        const select = e.target.closest("[data-cart-variant]");
        if (!select) return;
        const idx = Number(select.dataset.cartVariant);
        const currentItem = cart[idx];
        const { color, size } = skusOf(findProduct(currentItem.id))[select.value];
        const duplicate = cart.find((it, i) => i !== idx && it.id === currentItem.id && it.color === color && it.size === size);
        if (duplicate) {
            duplicate.qty += currentItem.qty;
            cart.splice(idx, 1);
        } else {
            Object.assign(currentItem, { color, size });
        }
        // Stok varian baru bisa lebih sedikit dari jumlah yang sudah dipilih.
        const checked = reconcileCart(cart, state.products);
        cart = checked.cart;
        setNotices(checked.notices);
        updateCartUI();
        showToast(`Varian diubah ke ${color}, ${size}`);
    });

    $("cart-items-list").addEventListener("click", (e) => {
        const inc = e.target.closest("[data-inc]");
        const dec = e.target.closest("[data-dec]");
        const rem = e.target.closest("[data-remove]");
        if (inc) {
            const item = cart[Number(inc.dataset.inc)];
            if (hasStockFor(findProduct(item.id), item)) item.qty += 1;
        } else if (dec) {
            const i = Number(dec.dataset.dec);
            cart[i].qty -= 1;
            if (cart[i].qty <= 0) cart.splice(i, 1);
        } else if (rem) {
            cart.splice(Number(rem.dataset.remove), 1);
        } else {
            return;
        }
        setNotices([]);
        updateCartUI();
    });

    const cartDrawer = $("cart-drawer");
    const cartBackdrop = $("cart-backdrop");
    function openCart() {
        cartBackdrop.classList.remove("hidden");
        cartDrawer.classList.remove("translate-x-full");
        cartDrawer.classList.add("shadow-2xl");
        VeraDialog.open(cartDrawer, closeCart);
    }
    function closeCart() {
        cartBackdrop.classList.add("hidden");
        cartDrawer.classList.add("translate-x-full");
        // Bayangan drawer yang tertutup masih terlihat di tepi layar.
        cartDrawer.classList.remove("shadow-2xl");
        VeraDialog.close(cartDrawer);
    }
    $("open-cart-btn").addEventListener("click", openCart);
    $("close-cart-btn").addEventListener("click", closeCart);
    cartBackdrop.addEventListener("click", closeCart);

    // Checkout Modal Logic
    const checkoutModal = $("checkout-modal");
    const checkoutForm = $("checkout-form");
    const successView = $("checkout-success-view");

    function isCheckingOut() {
        return !checkoutModal.classList.contains("hidden") && !checkoutForm.classList.contains("hidden");
    }

    const cartWeight = () => cart.reduce((sum, item) => sum + findProduct(item.id).weight * item.qty, 0);
    const fallbackOptions = () => estimateShipping(state.settings.rates, $("co-postal").value.trim(), cartWeight());

    function renderShipping(options, message) {
        shippingOptions = options;
        selectedShipping = Math.max(0, options.findIndex(o => o.courier === chosenCourier));
        if (options.length && chosenCourier && options[selectedShipping].courier !== chosenCourier) {
            setNotices([...notices, `Kurir ${chosenCourier} tidak tersedia, pilihan diganti ke ${options[0].courier}.`]);
            chosenCourier = null;
        }
        $("shipping-status").textContent = message;
        $("shipping-options").innerHTML = options.map((o, i) => `
            <label class="border border-vera-line rounded-sm p-3.5 cursor-pointer hover:border-vera-ink transition flex flex-col justify-between has-[:checked]:border-vera-ink has-[:checked]:bg-vera-stone">
                <span class="flex items-start justify-between gap-2 mb-2">
                    <span class="text-xs font-semibold">${escapeHtml(o.courier)}</span>
                    <input type="radio" name="courier" value="${i}" ${i === selectedShipping ? "checked" : ""} class="accent-[#1a1a1a]">
                </span>
                <span class="text-xs text-vera-muted">${escapeHtml(o.eta)}</span>
                <span class="text-xs font-medium mt-1">${formatRp(o.price)}</span>
            </label>
        `).join("");
        updateCheckoutSummary();
    }

    function showFallback() {
        usingFallback = true;
        const options = fallbackOptions();
        renderShipping(options, options.length ? "Tarif perkiraan berdasarkan wilayah dan berat" : "Kode pos tidak dikenal. Periksa lagi kode pos Anda.");
    }

    // shippingKey menandai permintaan terbaru; jawaban untuk key lain diabaikan.
    async function loadShipping() {
        const postalCode = $("co-postal").value.trim();
        const key = /^\d{5}$/.test(postalCode) ? JSON.stringify({
            destination_postal_code: postalCode,
            weight: cartWeight(),
            value: getSubtotal()
        }) : null;

        if (key && key === shippingKey) {
            if (usingFallback && JSON.stringify(shippingOptions) !== JSON.stringify(fallbackOptions())) showFallback();
            else updateCheckoutSummary();
            return;
        }
        if (shippingRequest) shippingRequest.abort();
        shippingKey = key;
        usingFallback = false;
        renderShipping([], key ? "Menghitung ongkir…" : "Isi kode pos untuk melihat ongkir.");
        if (!key) return;

        shippingRequest = new AbortController();
        let rates = [];
        try {
            const response = await fetch("/api/cek-ongkir", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: key,
                signal: AbortSignal.any([shippingRequest.signal, AbortSignal.timeout(8000)])
            });
            if (response.ok) rates = (await response.json()).rates;
        } catch {
            // Gagal atau timeout: tarif cadangan dipakai di bawah.
        }
        if (key !== shippingKey) return;
        if (Array.isArray(rates) && rates.length) renderShipping(rates, "Tarif langsung dari kurir");
        else showFallback();
    }
    $("co-postal").addEventListener("input", loadShipping);

    $("shipping-options").addEventListener("change", (e) => {
        selectedShipping = Number(e.target.value);
        chosenCourier = shippingOptions[selectedShipping].courier;
        setNotices([]);
        updateCheckoutSummary();
    });

    // Voucher diperiksa ulang tiap render karena isi keranjang dan aturan admin bisa berubah.
    function currentVoucher() {
        return voucherCode ? checkVoucher(state.vouchers, voucherCode, getSubtotal()) : null;
    }

    function renderVoucher(voucher) {
        const active = Boolean(voucher && voucher.ok);
        $("co-voucher-status").textContent = !voucher ? "" : active ? `Voucher ${voucher.code} dipakai, hemat ${formatRp(voucher.discount)}.` : voucher.error;
        $("co-voucher-status").classList.toggle("text-emerald-700", active);
        $("co-voucher-status").classList.toggle("text-red-700", !active);
        $("co-voucher-btn").textContent = active ? "Hapus" : "Pakai";
        $("co-voucher").readOnly = active;
        $("co-discount-row").classList.toggle("hidden", !active);
        $("co-discount-label").textContent = active ? `Voucher ${voucher.code} (${voucher.percent}%)` : "";
        $("co-discount").textContent = active ? `−${formatRp(voucher.discount)}` : "";
        VeraDialog.keepFocus(() => {
            $("co-voucher-list").innerHTML = active ? "" : state.vouchers.filter(v => v.active).map(v => `
                <button type="button" data-voucher="${escapeHtml(v.code)}" class="px-3 min-h-[2.75rem] border border-dashed border-vera-muted rounded-sm text-xs hover:border-vera-ink transition"><b>${escapeHtml(v.code)}</b> diskon ${v.percent}%${v.minSpend ? `, min. ${formatRp(v.minSpend)}` : ""}</button>
            `).join("");
        });
    }

    function applyVoucher(code) {
        voucherCode = code.trim() || null;
        $("co-voucher").value = code.trim().toUpperCase();
        setNotices([]);
        updateCheckoutSummary();
    }
    $("co-voucher-btn").addEventListener("click", () => {
        applyVoucher(currentVoucher()?.ok ? "" : $("co-voucher").value);
    });
    $("co-voucher").addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        // Tanpa ini Enter langsung mengirim pesanan.
        e.preventDefault();
        applyVoucher(e.target.value);
    });
    $("co-voucher-list").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-voucher]");
        if (!btn) return;
        applyVoucher(btn.dataset.voucher);
        $("co-voucher-btn").focus();
    });

    function updateCheckoutSummary() {
        const subtotal = getSubtotal();
        const voucher = currentVoucher();
        renderVoucher(voucher);
        const discount = voucher && voucher.ok ? voucher.discount : 0;
        const option = shippingOptions[selectedShipping];
        $("co-subtotal").textContent = formatRp(subtotal);
        $("co-shipping").textContent = option ? formatRp(option.price) : "–";
        $("co-total").textContent = formatRp(subtotal - discount + (option ? option.price : 0));
        $("checkout-submit-btn").disabled = !option;

        $("checkout-items-summary").innerHTML = cart.map(item => `
            <div class="flex items-center gap-3">
                <img src="${escapeHtml(item.image)}" ${IMG_FALLBACK} alt="" width="48" height="64" class="w-12 h-16 object-cover rounded-sm bg-vera-stone">
                <div class="flex-1 min-w-0">
                    <p class="font-serif text-xs truncate">${escapeHtml(item.name)}</p>
                    <p class="text-xs text-vera-muted"><span class="text-vera-ink font-medium">${escapeHtml(item.color)}, ${escapeHtml(item.size)}</span> &middot; Jumlah: ${item.qty}</p>
                </div>
                <span class="text-xs font-medium">${formatRp(item.price * item.qty)}</span>
            </div>
        `).join("");
    }

    // Alamat diisi sebagai satu kesatuan, dan tidak menimpa yang sudah diketik.
    async function fillFromProfile() {
        if (!account) return;
        $("co-name").value ||= account.name;
        $("co-email").value ||= account.email;
        const saved = await VeraAuth.savedAddress();
        const fields = { address: $("co-address"), city: $("co-city"), postalCode: $("co-postal") };
        if (!saved || !isCheckingOut() || Object.values(fields).some(el => el.value.trim())) return;
        Object.entries(fields).forEach(([field, el]) => { el.value = saved[field]; });
        loadShipping();
    }

    $("proceed-checkout-btn").addEventListener("click", () => {
        closeCart();
        hideToast();
        checkoutForm.classList.remove("hidden");
        successView.classList.add("hidden");
        checkoutModal.classList.replace("hidden", "flex");
        VeraDialog.open(checkoutModal, closeCheckoutModal);
        if (usingFallback) shippingKey = null;
        loadShipping();
        // Gagal mengambil alamat tidak menghalangi checkout; pembeli tinggal mengetiknya.
        fillFromProfile().catch(() => {});
    });

    function closeCheckoutModal() {
        if (submitting) return;
        if (!isCheckingOut()) checkoutForm.reset();
        checkoutModal.classList.replace("flex", "hidden");
        VeraDialog.close(checkoutModal);
        if (pendingOrder) {
            pendingOrder = null;
            refresh();
        }
    }
    $("close-checkout-btn").addEventListener("click", closeCheckoutModal);
    $("checkout-backdrop").addEventListener("click", closeCheckoutModal);

    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        // Submit kedua bisa datang saat pesanan pertama masih diproses.
        if (submitting || !isCheckingOut() || !shippingOptions[selectedShipping]) return;
        const value = id => $(id).value.trim();
        const voucher = currentVoucher();
        const input = {
            customer: {
                name: value("co-name"), phone: value("co-phone"), email: value("co-email"),
                address: value("co-address"), city: value("co-city"), postalCode: value("co-postal")
            },
            cart,
            shipping: shippingOptions[selectedShipping],
            payment: document.querySelector('input[name="payment"]:checked').value,
            voucher: voucher && voucher.ok ? { code: voucher.code, discount: voucher.discount } : null
        };
        const key = JSON.stringify(input);
        if (!pendingOrder || pendingOrder.key !== key) pendingOrder = { key, requestId: crypto.randomUUID() };
        setSubmitting(true);
        let result;
        try {
            result = await store.placeOrder({ ...input, requestId: pendingOrder.requestId });
        } catch (error) {
            setSubmitting(false);
            if (!error.unsure) pendingOrder = null;
            setNotices([error.unsure ? "Koneksi terputus. Coba lagi; pesanan tidak akan tercatat dua kali." : error.message]);
            return;
        }
        setSubmitting(false);
        pendingOrder = null;
        if (!result.ok) {
            const kept = result.notices;
            setNotices([]);
            await refresh();
            // Penyesuaian keranjang sudah menjelaskan perubahan yang sama dengan lebih rinci.
            if (!notices.length) setNotices(kept);
            return;
        }
        cart = [];
        chosenCourier = null;
        voucherCode = null;
        setNotices([]);
        showSuccess(result.order);
        updateCartUI();
        refresh();
    });

    // Isi form dan keranjang dikunci selama menunggu jawaban, supaya sama dengan yang dikirim.
    function setSubmitting(value) {
        submitting = value;
        checkoutForm.inert = value;
        $("checkout-submit-btn").textContent = value ? "Memproses…" : "Konfirmasi & Bayar";
        if (!value) checkoutModal.focus();
    }

    function showSuccess(order) {
        $("success-note").textContent = order.status === "Menunggu Bayar"
            ? "Pesanan Anda tercatat dan menunggu pembayaran."
            : "Pesanan Anda sedang diproses.";
        $("success-order-id").textContent = order.id;
        $("success-track").href = "pesanan.html" + order.id;
        $("success-eta").textContent = `${order.courier} (${order.eta})`;
        $("success-recipient").textContent = `${order.customer} (${order.city}, ${order.postalCode})`;
        $("success-payment").textContent = order.payment;
        $("success-items-list").innerHTML = order.items.map(item => `
            <div class="flex justify-between gap-2 text-xs">
                <span class="text-vera-ink min-w-0 break-words">${escapeHtml(item.name)} <span class="text-vera-muted">(${escapeHtml(item.color)}, ${escapeHtml(item.size)} &times; ${item.qty})</span></span>
                <span class="font-medium flex-shrink-0">${formatRp(item.price * item.qty)}</span>
            </div>
        `).join("");
        $("success-discount-row").classList.toggle("hidden", !order.voucher);
        $("success-discount-label").textContent = `Voucher ${order.voucher}`;
        $("success-discount").textContent = `−${formatRp(order.discount)}`;
        $("success-shipping").textContent = formatRp(order.shipping);
        $("success-total").textContent = formatRp(orderTotal(order));
        checkoutForm.classList.add("hidden");
        successView.classList.remove("hidden");
        successView.scrollTop = 0;
        checkoutModal.focus();
    }

    $("back-to-shop-btn").addEventListener("click", closeCheckoutModal);

    // Menyamakan halaman dengan data terbaru, misalnya setelah produk diubah di admin.
    function syncFromStore() {
        // Selama hasil checkout belum pasti, stok yang berkurang bisa jadi milik pesanan ini sendiri.
        if (submitting || pendingOrder) return;
        state = store.getState();
        const checked = reconcileCart(cart, state.products);
        cart = checked.cart;
        if (checked.notices.length) setNotices([...notices, ...checked.notices]);
        renderStoreName();
        renderProducts();
        updateCartUI();
        if (currentQVId !== null) {
            if (findProduct(currentQVId)) renderQuickView();
            else closeQuickView();
        }
        if (isCheckingOut()) {
            if (cart.length === 0) {
                closeCheckoutModal();
                openCart();
            } else {
                const before = shippingOptions;
                loadShipping();
                if (before.length && before !== shippingOptions) setNotices([...notices, "Ongkir dihitung ulang."]);
            }
        }
    }

    async function refresh() {
        try {
            await store.load();
        } catch {
            // Data yang sudah tampil tetap dipakai; checkout diperiksa lagi oleh database.
            if (!loaded) showLoadError();
            return;
        }
        // Pemuatan ini didahului yang lebih baru, dan data pertama belum tiba.
        if (!store.getState().settings) return;
        loaded = true;
        syncFromStore();
    }

    function showLoadError() {
        $("product-grid").innerHTML = `
            <div role="alert" class="col-span-full py-16 text-center text-sm text-vera-muted">
                <p>Produk belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.</p>
                <button type="button" data-reload class="mt-4 px-6 py-3 border border-vera-ink text-vera-ink text-xs uppercase tracking-[0.12em] rounded-sm hover:bg-vera-ink hover:text-white transition">Coba lagi</button>
            </div>`;
        if (isCatalog) $("product-count").textContent = "";
    }
    $("product-grid").addEventListener("click", (e) => {
        if (e.target.closest("[data-reload]")) location.reload();
    });

    async function refreshAccount() {
        account = await VeraAuth.account();
        $("account-link").textContent = account ? "Profil" : "Masuk";
        $("account-link").href = account ? "profil.html" : "login.html";
    }

    // pageshow juga jalan saat kembali dengan tombol Back, jadi nama akun tidak basi.
    window.addEventListener("pageshow", (e) => {
        // Halaman dari tombol Back bisa ketinggalan isi tas dan data yang diubah di halaman lain.
        if (e.persisted) {
            cart = readCart();
            refresh();
        }
        // Browser bisa memulihkan isi form lama, misalnya milik akun yang sudah keluar.
        if (!isCheckingOut()) {
            checkoutForm.reset();
            voucherCode = null;
        }
        // Tanpa jaringan, toko tetap bisa dilihat sebagai tamu.
        refreshAccount().catch(() => {});
    });

    $("product-grid").innerHTML = '<p role="status" class="col-span-full py-16 text-center text-sm text-vera-muted">Memuat produk…</p>';
    updateCartUI();
    refresh();
    if (VeraDb) store.subscribe(["products", "product_sizes", "vouchers", "settings"], refresh);
})();
