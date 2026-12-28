// Sambungan ke Supabase. Kunci ini memang publik; yang menjaga data adalah aturan akses di supabase/migrations.
// Jangan pernah menaruh kunci "secret" atau "service_role" di sini.
(function () {
    // Ubah ke true setelah SMTP dipasang di Supabase; tanpa itu link reset tidak sampai ke pembeli.
    globalThis.VERA_RESET_EMAIL = false;
    // supabase tidak ada jika CDN gagal dimuat; halaman menampilkan pesan gagalnya sendiri.
    globalThis.VeraDb = globalThis.supabase?.createClient(
        "https://dmuauqdtjscznftownut.supabase.co",
        "sb_publishable_Lhk_oR3wIj1TO_dgc18IPQ_vrEO_d8Q"
    );
})();
