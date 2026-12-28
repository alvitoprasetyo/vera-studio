// Perilaku modal bersama: Escape, fokus, dan mengunci bagian halaman di belakangnya.
(function () {
    let active = null;

    function selectorOf(el) {
        const data = el ? [...el.attributes].filter(a => a.name.startsWith("data-")) : [];
        return data.length ? el.localName + data.map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join("") : "";
    }

    function refocus(el, selector) {
        const target = el && el.isConnected ? el : selector && document.querySelector(selector);
        if (target) target.focus();
    }

    // Drawer yang tertutup tetap ada di layar luar, jadi harus selalu inert.
    function release() {
        [...document.body.children].forEach(el => { el.inert = el.hasAttribute("data-drawer"); });
    }

    function open(el, onClose) {
        const opener = document.activeElement;
        active = { el, onClose, opener, selector: selectorOf(opener) };
        [...document.body.children].forEach(child => {
            child.inert = child !== el && child.id !== "toast" && !child.hasAttribute("data-backdrop");
        });
        el.focus({ preventScroll: true });
    }

    function close(el) {
        if (!active || active.el !== el) return;
        const { opener, selector } = active;
        active = null;
        release();
        refocus(opener, selector);
    }

    // Render ulang mengganti tombol yang sedang difokus; kembalikan fokus ke penggantinya.
    function keepFocus(render) {
        const el = document.activeElement;
        const selector = selectorOf(el);
        render();
        if (el && !el.isConnected) refocus(null, selector);
    }

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && active) active.onClose();
    });

    globalThis.VeraDialog = { open, close, keepFocus };
})();
