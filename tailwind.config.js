/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0d6e6e',
          dark: '#0a5757',
        },
      },
    },
  },
  plugins: [],
};
