/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#183047',
        canvas: '#F7F3ED',
        brand: '#B97824',
        cream: '#EAE0D2',
        forest: '#20382F',
        entry: '#16856B',
        exit: '#D55745',
      },
      boxShadow: { card: '0 1px 2px rgb(15 23 42 / 0.04), 0 12px 30px rgb(15 23 42 / 0.05)' },
      borderRadius: { '2xl': '1.25rem' },
    },
  },
  plugins: [],
}
