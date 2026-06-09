/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f7fc',
          100: '#e0effa',
          200: '#b9ddf5',
          300: '#87c3ed',
          400: '#4ba3e1',
          500: '#006fbf',
          600: '#0063ab',
          700: '#00508b',
          800: '#00406f',
          900: '#002f54',
          950: '#001b33',
        },
        accent: {
          50: '#f4fbe7',
          100: '#e7f7cd',
          200: '#ceee9d',
          300: '#abe162',
          400: '#8bcf32',
          500: '#68bb29',
          600: '#50971d',
          700: '#3e7417',
          800: '#335d16',
          900: '#2c5016',
          950: '#142d06',
        },
        slate: {
          950: '#0b0f19', // Linear/Stripe style dark
        }
      },
      animation: {
        'gradient-x': 'gradient-x 15s ease infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        }
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.04)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow': '0 0 15px rgba(0, 111, 191, 0.15)',
      }
    },
  },
  plugins: [],
}
