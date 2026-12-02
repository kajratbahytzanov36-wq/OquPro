/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#101B2C', 900: '#0B1320', 800: '#101B2C', 700: '#172840', 600: '#1F3452', 500: '#2A4468' },
        deep: '#172840',
        gold: { DEFAULT: '#D6AD62', light: '#E8CC92', dark: '#A9843F' },
        ivory: '#F4EFE5',
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"PT Serif"', 'Georgia', 'serif'],
        sans: ['Inter', '"PT Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(214,173,98,.35), 0 10px 40px -12px rgba(214,173,98,.35)',
        card: '0 20px 50px -25px rgba(0,0,0,.6)',
      },
      backgroundImage: {
        'gold-grad': 'linear-gradient(135deg,#E8CC92 0%,#D6AD62 45%,#A9843F 100%)',
      },
    },
  },
  plugins: [],
};
