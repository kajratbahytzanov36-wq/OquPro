import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./static/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B1220",
        bg2: "#111C2E",
        card: "#17253A",
        line: "rgba(148,163,184,0.14)",
        brand: { DEFAULT: "#20C997", 400: "#3BE0AE", 600: "#14A37A" },
        cyan: { DEFAULT: "#35C6E8" },
        violet: { DEFAULT: "#8B7CFF" },
        ink: { DEFAULT: "#F8FAFC", 2: "#CBD5E1", 3: "#94A3B8", 4: "#64748B" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(32,201,151,.35), 0 8px 30px -8px rgba(32,201,151,.45)",
        card: "0 10px 30px -12px rgba(0,0,0,.6)",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        rise: { "0%": { transform: "translateY(0)", opacity: "0.9" }, "100%": { transform: "translateY(-160px)", opacity: "0" } },
        pulseRing: { "0%": { transform: "scale(.9)", opacity: ".8" }, "100%": { transform: "scale(1.6)", opacity: "0" } },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        rise: "rise 2.4s linear infinite",
        pulseRing: "pulseRing 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
