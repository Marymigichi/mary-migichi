/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#fdfbf7',
          100: '#faf5ec',
          200: '#f4ebd9',
          300: '#ecdcc0',
          400: '#ddc79e',
          500: '#c9ad7d',
        },
        blush: {
          50: '#fef5f7',
          100: '#fde8ee',
          200: '#fbd0dd',
          300: '#f7a8c0',
          400: '#f17a9c',
          500: '#e85d83',
          600: '#d63d68',
          700: '#b82b53',
        },
        teal: {
          50: '#f0fbfa',
          100: '#d7f5f2',
          200: '#b0ebe7',
          300: '#7dd9d4',
          400: '#4cc0bd',
          500: '#2ba39f',
          600: '#1f8582',
          700: '#1c6b69',
        },
        ink: {
          50: '#f6f6f4',
          100: '#e8e8e3',
          200: '#d1d1c9',
          300: '#a8a89e',
          400: '#7a7a6f',
          500: '#525249',
          600: '#3d3d36',
          700: '#2a2a25',
          800: '#1a1a16',
          900: '#0f0f0d',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        floatY: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-22px) rotate(8deg)' },
        },
        floatX: {
          '0%, 100%': { transform: 'translateX(0) translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateX(18px) translateY(-14px) rotate(-6deg)' },
        },
        splash: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)', opacity: '0.5' },
          '50%': { transform: 'scale(1.15) rotate(10deg)', opacity: '0.8' },
        },
        brushSweep: {
          '0%': { transform: 'translateX(-120%) skewX(-12deg)' },
          '100%': { transform: 'translateX(220%) skewX(-12deg)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        floatY: 'floatY 7s ease-in-out infinite',
        floatX: 'floatX 9s ease-in-out infinite',
        splash: 'splash 8s ease-in-out infinite',
        brushSweep: 'brushSweep 4s ease-in-out infinite',
        fadeUp: 'fadeUp 0.6s ease-out forwards',
        fadeIn: 'fadeIn 0.5s ease-out forwards',
        scaleIn: 'scaleIn 0.4s ease-out forwards',
        slideInRight: 'slideInRight 0.35s ease-out forwards',
        pulseSoft: 'pulseSoft 2s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
        spinSlow: 'spinSlow 18s linear infinite',
        wiggle: 'wiggle 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
