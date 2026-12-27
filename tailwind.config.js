/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F5',
        cream: '#F3EEE6',
        sand: '#E8E0D4',
        espresso: '#1A1714',
        charcoal: '#2A2520',
        muted: '#6F665C',
        gold: {
          DEFAULT: '#B88A44',
          light: '#D4AF6E',
          dark: '#8E672B',
          soft: '#F5ECDC',
        },
        sage: {
          DEFAULT: '#2D6A4F',
          soft: '#E6F2EC',
        },
        terracotta: {
          DEFAULT: '#C85A32',
          soft: '#FBECE6',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        luxury: '0 10px 40px -12px rgba(26, 23, 20, 0.08)',
        elevated: '0 20px 60px -16px rgba(26, 23, 20, 0.14)',
        phone: '0 32px 80px -20px rgba(26, 23, 20, 0.32)',
      },
    },
  },
  plugins: [],
};
