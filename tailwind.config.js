/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        blush: '#F8E5E9', dusty: '#D9A1AC', ivory: '#FFF9F6',
        mauve: '#A86C7A', plum: '#513A42', champagne: '#C5A37A',
      },
      fontFamily: {
        display: ['Playfair Display', 'Noto Serif', 'Georgia', 'serif'],
        body: ['Be Vietnam Pro', 'Noto Sans', 'Arial', 'sans-serif'],
        script: ['Dancing Script', 'cursive'],
      },
    },
  },
  plugins: [],
};
