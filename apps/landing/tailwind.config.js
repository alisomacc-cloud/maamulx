/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        maamulx: {
          blue: "#2563EB",
          orange: "#FF7A00",
          emerald: "#10B981",
          dark: "#0F172A",
          navy: "#0B1220",
          surface: "#111827",
          light: "#F8FAFC",
        },
      },
    },
  },

  plugins: [],
};