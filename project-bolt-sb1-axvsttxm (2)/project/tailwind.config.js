/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07080c',
          900: '#0b0d13',
          850: '#0f1219',
          800: '#141823',
          700: '#1c2130',
          600: '#2a3145',
        },
        crimson: {
          DEFAULT: '#e0354d',
          soft: '#f0627a',
          deep: '#8f1f31',
        },
        cherry: {
          DEFAULT: '#D9536F',
          soft: '#F2A9BD',
          deep: '#8F2D46',
        },
        gold: {
          DEFAULT: '#E7C894',
          soft: '#F3DDB8',
          deep: '#A8834E',
        },
        mist: {
          DEFAULT: '#9aa3b5',
          bright: '#e8ebf2',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Cairo', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fadeUp .45s cubic-bezier(.2,.7,.3,1) both',
        'fade-in': 'fadeIn .3s ease both',
        shimmer: 'shimmer 2.6s linear infinite',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        shimmer: {
          from: { backgroundPosition: '-200% 0' },
          to: { backgroundPosition: '200% 0' },
        },
        pulseSoft: {
          '0%,100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06)',
        glowCrimson: '0 0 24px rgba(217,83,111,.4)',
        glowGold: '0 0 24px rgba(231,200,148,.3)',
      },
    },
  },
  plugins: [],
};
