/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Manrope', 'sans-serif'],
      },
      colors: {
        primary: '#3668E8',
        secondary: '#FF8145',
        background: '#F7F8FB',
      },
    },
  },
  plugins: [],
};
