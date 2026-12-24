import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        burgundy: "#481327",
        wine: "#76223E",
        darkRose: "#76223E",
        velvet: "#A83F59",
        rose: "#D79AA6",
        dustyRose: "#D79AA6",
        magnolia: "#F7EDE5",
        ivory: "#FFF9F1",
        gold: "#C9A66B",
        blush: "#EFCFD1"
      },
      fontFamily: {
        cinematic: ["var(--font-cormorant)", "serif"],
        title: ["var(--font-playfair)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        script: ["var(--font-allura)", "cursive"]
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" }
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.1)" }
        },
        shimmerGold: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        swaySlow: {
          "0%, 100%": { transform: "translateX(-8px) rotate(-3deg)" },
          "50%": { transform: "translateX(8px) rotate(3deg)" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 1.15s ease-in-out infinite",
        shimmerGold: "shimmerGold 6s linear infinite",
        swaySlow: "swaySlow 7s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
export default config;
