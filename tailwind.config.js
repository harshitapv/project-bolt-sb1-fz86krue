/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#fdfbf7',
          100: '#faf5ec',
          200: '#f3e9d6',
        },
        forest: {
          50: '#f0f9ec',
          100: '#dcf0d2',
          200: '#bce0ac',
          300: '#8fc97a',
          400: '#5faa4a',
          500: '#3e8c2e',
          600: '#2f7023',
          700: '#27591e',
          800: '#21481b',
          900: '#1c3c18',
          950: '#0f2110',
        },
        amber: {
          50: '#fff8ec',
          100: '#ffedcc',
          200: '#ffd999',
          300: '#ffc05c',
          400: '#fba733',
          500: '#e88512',
          600: '#c6660c',
          700: '#a4510a',
        },
        clay: {
          50: '#fbf3ef',
          100: '#f3ddd1',
          200: '#e4b69d',
          300: '#d18b6b',
          400: '#b96a48',
          500: '#9d5235',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(31, 56, 24, 0.08)',
        card: '0 8px 30px -10px rgba(31, 56, 24, 0.12)',
        lift: '0 18px 40px -12px rgba(31, 56, 24, 0.22)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '60%': { transform: 'scale(1.03)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'flow': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'pop': 'pop 0.35s cubic-bezier(0.34,1.56,0.64,1) both',
        'slide-in': 'slide-in 0.4s ease-out both',
        'flow': 'flow 2.4s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
        'shimmer': 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
