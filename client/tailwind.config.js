/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgPrimary: "#09090b",
        bgSecondary: "#18181b",
        bgTertiary: "#27272a",

        textPrimary: "#f4f4f5",
        textSecondary: "#a1a1aa",
        textTertiary: "#71717a",

        accentPrimary: "#6366f1",
        accentHover: "#4f46e5",

        border: "#3f3f46",
        error: "#ef4444",
      },
    },
  },
  plugins: [],
};
