/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "#0B0E14",
          50: "#F5F6F8",
          100: "#E8EAEF",
          200: "#C7CCD9",
          800: "#161B26",
          900: "#0B0E14",
          950: "#06080C",
        },
        ink: {
          DEFAULT: "#0B0E14",
          light: "#F5F6F8",
        },
        accent: {
          DEFAULT: "#6C5CE7",
          50: "#F1EFFD",
          100: "#E3DFFB",
          400: "#8B7DEE",
          500: "#6C5CE7",
          600: "#5642D6",
          700: "#4531B3",
        },
        sideA: {
          DEFAULT: "#1FD8A4",
          50: "#E6FBF4",
          500: "#1FD8A4",
          700: "#15A07A",
        },
        sideB: {
          DEFAULT: "#FF6B7A",
          50: "#FFEDEF",
          500: "#FF6B7A",
          700: "#D6485A",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,14,20,0.04), 0 8px 24px -8px rgba(11,14,20,0.12)",
        "card-dark":
          "0 1px 2px rgba(0,0,0,0.2), 0 8px 24px -8px rgba(0,0,0,0.5)",
        glow: "0 0 0 1px rgba(108,92,231,0.3), 0 0 24px -4px rgba(108,92,231,0.45)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(108,92,231,0.45)" },
          "70%": { boxShadow: "0 0 0 10px rgba(108,92,231,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(108,92,231,0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "pulse-ring": "pulse-ring 2s infinite",
      },
    },
  },
  plugins: [],
};
