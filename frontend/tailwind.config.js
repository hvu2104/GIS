/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gis: {
          bg: '#0E1118',
          card: '#161B26',
          border: '#2A3347',
          accent: '#3E92CC',
        }
      }
    },
  },
  plugins: [],
}
