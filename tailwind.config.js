export default {
    content: ["./*.html", "./js/*.js"],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            },
            colors: {
                vera: {
                    bg: '#faf9f7',
                    ink: '#1a1a1a',
                    muted: '#6e6a63',
                    line: '#e6e2dc',
                    stone: '#f2efe9'
                }
            }
        }
    }
};
