// Akun dan sesi untuk demo, bukan pengamanan: semuanya hidup di browser pengunjung.
(function () {
    const RESET_LIFETIME = 15 * 60 * 1000;
    const ACCOUNTS_KEY = "vera-accounts-v1";
    const SESSION_KEY = "vera-session";
    const ADDRESSES_KEY = "vera-addresses-v1";

    // Sengaja terbuka: ditampilkan sebagai contekan di login.html.
    const DEMO_ACCOUNTS = [
        { role: "admin", name: "Admin Utama", email: "admin@verastudio.id", password: "vera-admin-demo" },
        { role: "buyer", name: "Buyer Demo", email: "buyer@verastudio.id", password: "vera-buyer-demo" }
    ];

    const failed = error => ({ ok: false, error });
    const cleanEmail = email => email.trim().toLowerCase();
    const findByEmail = (accounts, email) => accounts.find(a => a.email === email);
    const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");

    // ----- Akun -----
    function readAccounts(storage) {
        try {
            const accounts = JSON.parse(storage.getItem(ACCOUNTS_KEY));
            return Array.isArray(accounts) ? accounts.filter(a => a && a.email && a.salt && a.hash) : [];
        } catch {
            return [];
        }
    }

    function writeAccounts(storage, accounts) {
        try {
            storage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
            return true;
        } catch {
            return false;
        }
    }

    async function hashPassword(password, salt) {
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 600000 }, key, 256);
        return toHex(new Uint8Array(bits));
    }

    const randomHex = () => toHex(crypto.getRandomValues(new Uint8Array(16)));

    async function newSecret(password) {
        const salt = randomHex();
        return { salt, hash: await hashPassword(password, salt) };
    }

    const STORAGE_ERROR = "Browser ini memblokir penyimpanan. Pakai akun dari contekan.";
    const RESET_ERROR = "Link reset sudah kedaluwarsa atau tidak berlaku lagi. Minta link baru.";
    const PASSWORD_ERROR = "Password minimal 8 karakter.";

    async function login(storage, input) {
        const email = cleanEmail(input.email);
        const demo = findByEmail(DEMO_ACCOUNTS, email);
        const saved = findByEmail(readAccounts(storage), email);
        const match = demo ? demo.password === input.password
            : saved && saved.hash === await hashPassword(input.password, saved.salt);
        if (!match) return failed("Email atau password salah.");
        return { ok: true, account: demo ? { role: demo.role, name: demo.name, email } : { role: "buyer", name: saved.name, email } };
    }

    async function register(storage, input) {
        const name = input.name.trim();
        const email = cleanEmail(input.email);
        if (!name) return failed("Nama wajib diisi.");
        if (!/^\S+@\S+$/.test(email)) return failed("Format email belum benar.");
        if (input.password.length < 8) return failed(PASSWORD_ERROR);
        const secret = await newSecret(input.password);
        const accounts = readAccounts(storage);
        if (findByEmail(DEMO_ACCOUNTS, email) || findByEmail(accounts, email)) return failed("Email ini sudah terdaftar. Silakan masuk.");
        if (!writeAccounts(storage, [...accounts, { name, email, ...secret }])) return failed(STORAGE_ERROR);
        return { ok: true, account: { role: "buyer", name, email } };
    }

    const findByReset = (accounts, token, now) => accounts.find(a => a.reset && a.reset.token === token && a.reset.expires > now);

    // Email yang tidak terdaftar juga ok, tetapi tanpa token, supaya pesannya sama.
    function requestReset(storage, input, now = Date.now()) {
        const email = cleanEmail(input.email);
        if (findByEmail(DEMO_ACCOUNTS, email)) return failed("Password akun demo tidak bisa diganti. Lihat contekan.");
        const accounts = readAccounts(storage);
        const account = findByEmail(accounts, email);
        if (!account) return { ok: true };
        account.reset = { token: randomHex(), expires: now + RESET_LIFETIME };
        return writeAccounts(storage, accounts) ? { ok: true, token: account.reset.token } : failed(STORAGE_ERROR);
    }

    function isResetValid(storage, token, now = Date.now()) {
        return Boolean(findByReset(readAccounts(storage), token, now));
    }

    async function resetPassword(storage, { token, password }, now = Date.now()) {
        if (password.length < 8) return failed(PASSWORD_ERROR);
        const secret = await newSecret(password);
        const accounts = readAccounts(storage);
        const account = findByReset(accounts, token, now);
        if (!account) return failed(RESET_ERROR);
        Object.assign(account, secret);
        delete account.reset;
        return writeAccounts(storage, accounts) ? { ok: true, email: account.email } : failed(STORAGE_ERROR);
    }

    // ----- Alamat, satu per akun -----
    // Terpisah dari daftar akun karena akun demo tidak tersimpan di sana.
    function readAddresses(storage) {
        try {
            return JSON.parse(storage.getItem(ADDRESSES_KEY)) || {};
        } catch {
            return {};
        }
    }

    const savedAddress = (storage, email) => readAddresses(storage)[email] || null;

    function saveAddress(storage, email, input) {
        const saved = {};
        for (const field of ["phone", "address", "city", "postalCode"]) {
            saved[field] = input[field].trim();
            if (!saved[field]) return failed("Semua kolom alamat wajib diisi.");
        }
        if (!/^[0-9]{5}$/.test(saved.postalCode)) return failed("Kode pos terdiri dari 5 angka.");
        try {
            storage.setItem(ADDRESSES_KEY, JSON.stringify({ ...readAddresses(storage), [email]: saved }));
            return { ok: true };
        } catch {
            return failed("Browser ini memblokir penyimpanan, jadi alamat tidak bisa disimpan.");
        }
    }

    // ----- Sesi per tab -----
    function tabStorage() {
        try {
            return window.sessionStorage;
        } catch {
            return null;
        }
    }

    function session(storage) {
        try {
            return JSON.parse(storage.getItem(SESSION_KEY)) || null;
        } catch {
            return null;
        }
    }

    function startSession(storage, { role, name, email }) {
        try {
            storage.setItem(SESSION_KEY, JSON.stringify({ role, name, email }));
        } catch {
            // Penyimpanan diblokir: adminRedirect tetap membuka admin.
        }
    }

    function endSession(storage) {
        try {
            storage.removeItem(SESSION_KEY);
        } catch {
            // Penyimpanan diblokir, jadi tidak ada sesi yang tersimpan.
        }
    }

    // ----- Tujuan -----
    const knownHash = hash => hash === "#orders" ? hash : "";

    // Di file://, sebagian browser memisahkan penyimpanan tiap file, jadi peran admin dikirim lewat URL.
    function nextUrl({ role }, { hash, protocol }) {
        if (role !== "admin") return "index.html";
        return "admin.html" + (protocol === "file:" ? "?peran=admin" : "") + knownHash(hash);
    }

    // Alamat login jika tab ini belum masuk sebagai Admin, atau null jika boleh lanjut.
    function adminRedirect(storage, { search, hash, protocol }) {
        if (protocol === "file:" && new URLSearchParams(search).get("peran") === "admin") {
            startSession(storage, DEMO_ACCOUNTS[0]);
            return null;
        }
        const current = session(storage);
        if (current && current.role === "admin") return null;
        try {
            // Coba menulis: jika penyimpanan diblokir, admin dibuka saja supaya tidak berputar ke login.
            storage.setItem(SESSION_KEY, storage.getItem(SESSION_KEY) ?? "");
        } catch {
            return null;
        }
        return "login.html" + knownHash(hash);
    }

    globalThis.VeraAuth = { ACCOUNTS_KEY, RESET_ERROR, DEMO_ACCOUNTS, login, register, requestReset, isResetValid, resetPassword, savedAddress, saveAddress, tabStorage, session, startSession, endSession, nextUrl, adminRedirect };
})();
