/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Color de marca principal
        brand: {
          50: '#e6f9f9',
          100: '#b3f0ef',
          200: '#80e7e5',
          300: '#4ddedb',
          400: '#2dccc9',
          500: '#22bcb9',  // Color principal
          600: '#1da6a3',
          700: '#188f8d',
          800: '#137977',
          900: '#0e6361',
        },
      },
    },
  },
  plugins: [],
}

