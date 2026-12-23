/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#F7D51D',
          'yellow-dark': '#E5C30E',
          'yellow-soft': '#FFF9D6',
          black: '#111111',
          bg: '#F7F7F7',
          green: '#0C831F',
          'green-dark': '#096918',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(17, 17, 17, 0.04)',
        'card-hover': '0 10px 26px rgba(17, 17, 17, 0.09)',
        sticky: '0 4px 20px rgba(17, 17, 17, 0.06)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.375rem',
      },
    },
  },
  plugins: [],
};
