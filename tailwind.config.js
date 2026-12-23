module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#e6f6f6', 100: '#c5ebea', 500: '#14a3a0', DEFAULT: '#0a7a80', 700: '#08636a', 900: '#052f33' },
        accent: { DEFAULT: '#f97316', light: '#fdba74', dark: '#ea580c', ink: '#9a3412' },
        success: { DEFAULT: '#047857', 50: '#ecfdf5' },
        gold: '#F59E0B',
        slate: { 500: '#596579' },
        canvas: '#F5F7F6',
      },
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 4px 20px rgba(0,0,0,0.06)' },
      keyframes: { shimmer: { to: { backgroundPosition: '-200% 0' } } },
      animation: { shimmer: 'shimmer 1.4s linear infinite' },
    },
  },
  plugins: [],
};
