import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e14",
          soft: "#0f141d",
          card: "#141b26",
          elevate: "#1b2433",
        },
        ink: {
          DEFAULT: "#e6edf3",
          dim: "#9aa7b8",
          faint: "#5d6b7e",
        },
        line: "#222d3d",
        accent: {
          DEFAULT: "#4f9cff",
          soft: "#1d2c44",
        },
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#fb7185",
        violet: "#a78bfa",
        cyan: "#22d3ee",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.22s ease-out",
        "pop-in": "pop-in 0.14s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
