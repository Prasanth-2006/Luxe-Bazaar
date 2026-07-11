/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3E2723",
        secondary: "#C8A96A",
        background: "#F8F6F2",
        ink: "#222222",
        cream: "#FFFDFB",
      },
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["Poppins", "sans-serif"],
      },
      boxShadow: {
        luxe: "0 10px 40px -10px rgba(62, 39, 35, 0.18)",
        glass: "0 8px 32px 0 rgba(62, 39, 35, 0.1)",
      },
      borderRadius: {
        luxe: "1.25rem",
      },
    },
  },
  plugins: [],
};
