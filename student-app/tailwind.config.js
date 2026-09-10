/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Matched from the existing Mazain Solution admin login screen,
        // so the student app feels like the same product.
        brand: {
          navy: "#1E2338",
          teal: "#14B8A6",
          indigo: "#4F46E5",
          field: "#EEF0F3",
          border: "#E4E7EC",
          muted: "#8A93A6",
        },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(90deg, #14B8A6 0%, #4F46E5 100%)",
      },
      boxShadow: {
        card: "0 8px 30px rgba(20, 24, 40, 0.06)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};
