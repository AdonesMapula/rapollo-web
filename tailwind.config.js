/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Syne", "sans-serif"],
        body: ["DM Sans", "system-ui", "sans-serif"],
      },
      colors: {
        rapollo: {
          dark: "#0C0C0C",
          surface: "#111111",
          elevated: "#181818",
          border: "#262626",
          muted: "#737373",
          accent: "#B91C1C",
          "accent-dim": "#7F1D1D",
          white: "#FAFAFA",
        },
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "10px",
        lg: "14px",
        xl: "20px",
        full: "9999px",
      },
      boxShadow: {
        soft: "0 2px 20px rgba(0,0,0,0.25)",
        card: "0 8px 32px rgba(0,0,0,0.35)",
        glow: "0 0 40px rgba(185,28,28,0.2)",
      },
    },
  },
  plugins: [],
};
