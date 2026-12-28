// Tampilan pesanan yang dipakai bersama oleh admin dan halaman lacak pesanan.
(function () {
    const { escapeHtml, formatRp, orderSteps, orderTotal } = VeraStore;

    const formatDate = iso => new Date(iso).toLocaleDateString(VeraLang.locale, { day: "numeric", month: "short", year: "numeric" });
    const formatTime = iso => new Date(iso).toLocaleString(VeraLang.locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

    const BADGES = {
        "Menunggu Bayar": "bg-amber-50 text-amber-800 border-amber-200",
        Diproses: "bg-blue-50 text-blue-800 border-blue-200",
        Dikirim: "bg-purple-50 text-purple-800 border-purple-200",
        Selesai: "bg-emerald-50 text-emerald-800 border-emerald-200"
    };
    const badge = status => `<span class="flex-shrink-0 inline-block px-2.5 py-0.5 rounded-full border text-[10px] ${BADGES[status]}">${escapeHtml(status)}</span>`;

    const steps = order => `
        <ol aria-label="Tahapan pesanan" class="space-y-3">
            ${orderSteps(order).map(s => `
                <li class="flex items-center gap-3 ${s.done ? "" : "text-vera-muted"}" ${s.status === order.status ? 'aria-current="step"' : ""}>
                    <span aria-hidden="true" class="w-2.5 h-2.5 rounded-full border flex-shrink-0 ${s.done ? "bg-vera-ink border-vera-ink" : "border-vera-muted"}"></span>
                    <span class="flex-1 ${s.status === order.status ? "font-semibold" : ""}">${escapeHtml(s.status)}<span class="sr-only">${s.done ? "" : ", belum"}</span></span>
                    <span class="text-vera-muted">${s.at ? formatTime(s.at) : ""}</span>
                </li>`).join("")}
        </ol>`;

    const items = order => `
        <div class="space-y-2">
            <p class="text-[10px] uppercase tracking-wider text-vera-muted">Item Pesanan</p>
            ${order.items.map(it => `<div class="flex justify-between gap-3"><span class="min-w-0 break-words">${escapeHtml(it.name)} (${escapeHtml(it.color)}, ${escapeHtml(it.size)} &times; ${it.qty})</span><span class="font-medium whitespace-nowrap">${formatRp(it.price * it.qty)}</span></div>`).join("")}
            ${order.voucher ? `<div class="flex justify-between gap-3 text-emerald-700"><span>Voucher ${escapeHtml(order.voucher)}</span><span class="whitespace-nowrap">−${formatRp(order.discount)}</span></div>` : ""}
            <div class="flex justify-between gap-3 text-vera-muted pt-2 border-t border-vera-line"><span>Ongkos Kirim (${escapeHtml(order.courier)}, ${escapeHtml(order.eta)})</span><span class="whitespace-nowrap">${formatRp(order.shipping)}</span></div>
            <div class="flex justify-between font-semibold text-sm pt-2 border-t border-vera-line"><span>Total</span><span class="font-serif">${formatRp(orderTotal(order))}</span></div>
        </div>`;

    globalThis.VeraOrder = { formatDate, badgeClass: status => BADGES[status], badge, steps, items };
})();
