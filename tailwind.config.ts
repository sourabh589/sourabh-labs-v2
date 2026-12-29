import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#F2F4F3",
          soft: "#E9EEEC",
          bright: "#F9FBFA",
        },
        graphite: {
          DEFAULT: "#121A1B",
          50: "#EEF2F2",
          100: "#D8E0E1",
          200: "#B4C2C4",
          300: "#8B9FA2",
          400: "#63797C",
          500: "#47595C",
          600: "#344244",
          700: "#243032",
          800: "#192224",
          900: "#121A1B",
        },
        teal: {
          DEFAULT: "#0E5A5A",
          50: "#ECF5F5",
          100: "#D0E7E7",
          200: "#A3D0D0",
          300: "#6FB0B0",
          400: "#3C8A8A",
          500: "#1C6E6E",
          600: "#0E5A5A",
          700: "#0A4646",
          800: "#073434",
          900: "#042323",
        },
        clay: {
          DEFAULT: "#B85D3B",
          50: "#FBF1EC",
          100: "#F5DDD2",
          200: "#EBBAA5",
          300: "#DD9273",
          400: "#CE724E",
          500: "#B85D3B",
          600: "#994A2D",
          700: "#7A3A23",
        },
        slate: {
          mist: "#64748B",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        glass: "1.25rem",
        "glass-lg": "1.75rem",
      },
      boxShadow: {
        glass:
          "0 10px 36px rgba(18, 26, 27, 0.06), 0 1px 2px rgba(18, 26, 27, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.82)",
        "glass-hover":
          "0 18px 48px rgba(18, 26, 27, 0.10), 0 2px 6px rgba(18, 26, 27, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
        "glass-strong":
          "0 16px 52px rgba(18, 26, 27, 0.09), 0 2px 8px rgba(18, 26, 27, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
        "btn-primary": "0 8px 24px rgba(14, 90, 90, 0.24)",
      },
      keyframes: {
        driftA: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(28px, -24px, 0) scale(1.06)" },
        },
        driftB: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(-26px, 22px, 0) scale(0.95)" },
        },
      },
      animation: {
        "drift-a": "driftA 24s ease-in-out infinite",
        "drift-b": "driftB 19s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
