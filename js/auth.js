// Akun pembeli dan admin lewat Supabase Auth. Pemeriksaan peran di sini hanya untuk tampilan;
// hak akses sebenarnya dijaga aturan di database.
(function () {
    const failed = error => ({ ok: false, error });
    const cleanEmail = email => email.trim().toLowerCase();
    const PASSWORD_ERROR = "Password minimal 8 karakter.";
    const RESET_ERROR = "Link reset sudah kedaluwarsa atau tidak berlaku lagi.";
    const NETWORK_ERROR = "Koneksi gagal. Periksa internet, lalu coba lagi.";

    const MESSAGES = {
        invalid_credentials: "Email atau password salah.",
        email_not_confirmed: "Email belum dikonfirmasi. Cek kotak masukmu.",
        user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
        email_exists: "Email ini sudah terdaftar. Silakan masuk.",
        email_address_invalid: "Format email belum benar.",
        email_address_not_authorized: "Email tidak bisa dikirim ke alamat ini.",
        weak_password: "Password terlalu mudah ditebak. Pakai yang lebih panjang.",
        same_password: "Password baru harus berbeda dari yang lama.",
        over_request_rate_limit: "Terlalu banyak percobaan. Tunggu beberapa menit.",
        over_email_send_rate_limit: "Terlalu banyak permintaan email. Coba lagi nanti."
    };
    const errorMessage = error => MESSAGES[error.code] || (error.code ? "Permintaan ditolak. Coba lagi." : NETWORK_ERROR);

    async function toAccount(user) {
        const { data, error } = await VeraDb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
        if (error) throw new Error(NETWORK_ERROR);
        return { id: user.id, role: data ? "admin" : "buyer", name: user.user_metadata?.name || user.email, email: user.email };
    }

    // null jika belum masuk; melempar error jika jaringan gagal.
    async function account() {
        const { data, error } = await VeraDb.auth.getSession();
        if (error) throw new Error(NETWORK_ERROR);
        return data.session ? toAccount(data.session.user) : null;
    }

    async function login({ email, password }) {
        const { data, error } = await VeraDb.auth.signInWithPassword({ email: cleanEmail(email), password });
        if (error) return failed(errorMessage(error));
        return { ok: true, account: await toAccount(data.user) };
    }

    async function register(input) {
        const name = input.name.trim();
        const email = cleanEmail(input.email);
        if (!name) return failed("Nama wajib diisi.");
        if (name.length > 100) return failed("Nama maksimal 100 karakter.");
        if (!/^\S+@\S+$/.test(email)) return failed("Format email belum benar.");
        if (input.password.length < 8) return failed(PASSWORD_ERROR);
        const { data, error } = await VeraDb.auth.signUp({ email, password: input.password, options: { data: { name } } });
        if (error) return failed(errorMessage(error));
        // Tanpa sesi berarti konfirmasi email di Supabase masih menyala.
        if (!data.session) return failed("Cek email untuk mengonfirmasi akun, lalu masuk.");
        return { ok: true, account: await toAccount(data.user) };
    }

    // Hanya di browser ini; perangkat lain tetap masuk.
    const logout = () => VeraDb.auth.signOut({ scope: "local" });

    async function requestReset({ email }) {
        const { error } = await VeraDb.auth.resetPasswordForEmail(cleanEmail(email), { redirectTo: location.origin + location.pathname });
        return error ? failed(errorMessage(error)) : { ok: true };
    }

    async function resetPassword({ password }) {
        if (password.length < 8) return failed(PASSWORD_ERROR);
        const { error } = await VeraDb.auth.updateUser({ password });
        if (error) return failed(error.name === "AuthSessionMissingError" ? RESET_ERROR : errorMessage(error));
        await logout();
        return { ok: true };
    }

    // ----- Alamat, satu per akun -----
    async function savedAddress() {
        const { data, error } = await VeraDb.from("profiles").select("address, city, postalCode:postal_code").maybeSingle();
        if (error) throw new Error(NETWORK_ERROR);
        return data;
    }

    async function saveAddress(accountId, input) {
        const saved = {};
        for (const field of ["address", "city", "postalCode"]) {
            saved[field] = input[field].trim();
            if (!saved[field]) return failed("Semua kolom alamat wajib diisi.");
        }
        if (!/^[0-9]{5}$/.test(saved.postalCode)) return failed("Kode pos terdiri dari 5 angka.");
        const { error } = await VeraDb.from("profiles").upsert({ id: accountId, address: saved.address, city: saved.city, postal_code: saved.postalCode });
        return error ? failed(error.code ? "Alamat tidak bisa disimpan. Periksa lagi isinya." : NETWORK_ERROR) : { ok: true };
    }

    // ----- Tujuan setelah masuk -----
    const knownHash = hash => hash === "#orders" ? hash : "";
    const nextUrl = ({ role }, { hash }) => role === "admin" ? "admin.html" + knownHash(hash) : "index.html";
    const loginUrl = ({ hash }) => "login.html" + knownHash(hash);

    globalThis.VeraAuth = { RESET_ERROR, NETWORK_ERROR, account, login, register, logout, requestReset, resetPassword, savedAddress, saveAddress, nextUrl, loginUrl };
})();
