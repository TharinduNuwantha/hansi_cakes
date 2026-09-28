/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blush: "#FADADD",
          rose: "#F4C2C2",
          cream: "#FFFDD0",
          softwhite: "#FFFAFA",
          strawberry: "#FC5A8D",
          lavender: "#E6E6FA",
          peach: "#FFCBA4",
          gold: "#D4AF37",
          brown: "#3C2A21",
          charcoal: "#333333",
        }
      },
      fontFamily: {
        heading: ["'Playfair Display'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
}
