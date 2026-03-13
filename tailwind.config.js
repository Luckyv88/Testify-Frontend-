/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe',
          300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1',
          600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81',
        },
        surface: {
          1: '#0d0d14', 2: '#13131f', 3: '#1a1a2e', 4: '#21213a', 5: '#2a2a47',
        },
        accent: { DEFAULT: '#22d3ee', dark: '#0891b2' },
        success: { DEFAULT: '#22c55e', dark: '#16a34a' },
        error: { DEFAULT: '#f43f5e', dark: '#e11d48' },
        warning: { DEFAULT: '#f59e0b', dark: '#d97706' },
        xp: { DEFAULT: '#fbbf24', glow: '#f59e0b' },
      },
      boxShadow: {
        'glow-brand': '0 0 20px rgba(99, 102, 241, 0.4)',
        'glow-success': '0 0 20px rgba(34, 197, 94, 0.4)',
        'glow-error': '0 0 20px rgba(244, 63, 94, 0.4)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.6)',
      },
      animation: {
        'count-up': 'countUp 0.6s ease-out forwards',
        'page-enter': 'pageEnter 0.3s ease-out',
        'correct-flash': 'correctFlash 0.5s ease-out',
        'wrong-flash': 'wrongFlash 0.5s ease-out',
        'streak-pulse': 'streakPulse 2s infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        countUp: { '0%': { transform: 'scale(0.5)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        pageEnter: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        correctFlash: { '0%,100%': { backgroundColor: 'transparent' }, '50%': { backgroundColor: 'rgba(34, 197, 94, 0.2)' } },
        wrongFlash: { '0%,100%': { backgroundColor: 'transparent' }, '50%': { backgroundColor: 'rgba(244, 63, 94, 0.2)' } },
        streakPulse: { '0%,100%': { filter: 'drop-shadow(0 0 4px #f59e0b)' }, '50%': { filter: 'drop-shadow(0 0 12px #f59e0b)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
