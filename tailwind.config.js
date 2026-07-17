/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Riot / Valorant inspired palette (inspired, not copied)
        void: {
          900: "#0a0e14",
          800: "#0f1923",
          700: "#141e2b",
          600: "#1b2733",
          500: "#25313d",
        },
        riot: {
          red: "#ff4655",
          "red-dark": "#bd2130",
        },
        teal: {
          DEFAULT: "#0fd9c1",
          dark: "#0a9e8e",
        },
        gold: "#e2c044",
        ink: {
          100: "#eff3f6",
          300: "#c3ccd4",
          500: "#8b98a5",
          700: "#5a6672",
        },
        role: {
          duelist: "#ff6b6b",
          initiator: "#f7b955",
          controller: "#9b7bff",
          sentinel: "#3ec6a4",
          flex: "#dfe3e8",
        },
      },
      fontFamily: {
        display: ["'Rajdhani'", "'Oswald'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.45)",
        glow: "0 0 24px rgba(255,70,85,0.35)",
        "glow-teal": "0 0 24px rgba(15,217,193,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};
