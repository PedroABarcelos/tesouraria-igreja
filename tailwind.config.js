/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10253F',
        canvas: '#F4F7FB',
        brand: '#246BFD',
        cream: '#EEF4FF',
        forest: '#133C55',
        entry: '#128067',
        exit: '#D14D5B',
      },
      boxShadow: { card: '0 1px 2px rgb(15 23 42 / 0.04), 0 12px 32px rgb(15 35 65 / 0.055)' },
      borderRadius: { '2xl': '1.25rem' },
    },
  },
  plugins: [],
}
