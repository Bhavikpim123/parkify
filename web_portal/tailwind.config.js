/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#3182CE',
                'primary-hover': '#2B6CB0',
                'page': '#F5F7FA',
                'text-dark': '#1A202C',
                'text-grey': '#718096',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
