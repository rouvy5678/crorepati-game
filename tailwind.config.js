/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kbc: {
          bg: "#020617",
          navy: "#050b26",
          deep: "#09143c",
          indigo: "#111b47",
          gold: "#f59e0b",
          goldLight: "#fbbf24",
          goldBorder: "#eab308",
          blueBorder: "#2563eb",
          cyanGlow: "#38bdf8",
          purpleGlow: "#818cf8",
          correct: "#10b981",
          wrong: "#ef4444",
          locked: "#f59e0b",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-cinzel)", "Georgia", "serif"],
      },
      animation: {
        "pulse-gold": "pulseGold 1.5s infinite",
        "shimmer-line": "shimmerLine 3s infinite linear",
        "spin-slow": "spin 20s linear infinite",
      },
      keyframes: {
        pulseGold: {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 25px rgba(245, 158, 11, 0.6)" },
          "50%": { opacity: "0.75", boxShadow: "0 0 10px rgba(245, 158, 11, 0.3)" },
        },
        shimmerLine: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
