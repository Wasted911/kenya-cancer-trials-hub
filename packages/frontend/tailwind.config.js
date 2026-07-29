/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#edfcf5',
          100: '#d4f7e6',
          200: '#aceed2',
          300: '#76dfb8',
          400: '#3ec99a',
          500: '#1D9E75',
          600: '#0f8a64',
          700: '#0c6e51',
          800: '#0c5742',
          900: '#0b4837',
        },
        status: {
          recruiting: '#1D9E75',
          completed: '#378ADD',
          'not-yet': '#BA7517',
          'active-not': '#639922',
          terminated: '#D85A30',
          suspended: '#E24B4A',
          withdrawn: '#888780',
          invitation: '#7F77DD',
        },
        surface: {
          0: '#0f1117',
          1: '#161822',
          2: '#1e2030',
          3: '#262940',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backdropBlur: {
        'xs': '2px',
        'xl': '24px',
        '2xl': '40px',
      },
    },
  },
  plugins: [],
};
