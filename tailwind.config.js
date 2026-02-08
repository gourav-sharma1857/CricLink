/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cric-dark': '#020617', 
        'cric-slate': '#0f172a',
        'cric-neon': '#a3e635',
      },
    },
  },
  plugins: [],
}