/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          300: "#fdba74",
          500: "#f97316",
          700: "#c2410c",
          900: "#7c2d12",
        },
        ink: "#0f172a",
        mist: "#f8fafc",
        sand: "#f5f5f4",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Source Sans 3", "sans-serif"],
      },
      boxShadow: {
        card: "0 20px 60px rgba(15, 23, 42, 0.08)",
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top right, rgba(249, 115, 22, 0.15), transparent 40%), radial-gradient(circle at bottom left, rgba(20, 184, 166, 0.12), transparent 35%)",
      },
    },
  },
  plugins: [],
};

