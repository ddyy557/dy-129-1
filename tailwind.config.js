/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        neon: {
          cyan: "#00f0ff",
          green: "#00ff88",
          red: "#ff3366",
        },
        deep: {
          bg: "#0a0a1a",
          surface: "#12122a",
        },
      },
      fontFamily: {
        display: ["Orbitron", "monospace"],
        body: ["Rajdhani", "sans-serif"],
      },
      animation: {
        "pulse-glow": "pulseGlow 1.5s ease-in-out infinite",
        shake: "shake 0.4s ease-in-out",
        "flash-red": "flashRed 0.8s ease-in-out",
        "success-bg": "successBg 0.6s ease-out forwards",
        "scale-in": "scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "fade-in": "fadeIn 0.3s ease-out",
        "dot-activate": "dotActivate 0.3s ease-out forwards",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { filter: "drop-shadow(0 0 6px #00f0ff)" },
          "50%": { filter: "drop-shadow(0 0 16px #00f0ff)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-10px)" },
          "40%": { transform: "translateX(10px)" },
          "60%": { transform: "translateX(-6px)" },
          "80%": { transform: "translateX(6px)" },
        },
        flashRed: {
          "0%, 100%": { opacity: "1" },
          "25%": { opacity: "0.3" },
          "50%": { opacity: "1" },
          "75%": { opacity: "0.3" },
        },
        successBg: {
          "0%": { backgroundColor: "#0a0a1a" },
          "100%": { backgroundColor: "#0a2a1a" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.5)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        dotActivate: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.4)" },
          "100%": { transform: "scale(1.2)" },
        },
      },
    },
  },
  plugins: [],
};
