/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        nav: '0 -4px 16px -4px rgba(15, 23, 42, 0.08)',
        card: '0 2px 8px -2px rgba(15, 23, 42, 0.06)',
        float: '0 10px 25px -5px rgba(15, 23, 42, 0.16)',
      },
    },
  },
  plugins: [],
};
