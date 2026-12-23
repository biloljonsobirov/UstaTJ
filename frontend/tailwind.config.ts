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
        navy: "#0B1F3A",
        skybrand: "#0284C7",
        skyglow: "#38BDF8",
        canvas: "#F8FAFC",
        ink: "#0F172A",
        mute: "#475569",
        line: "#E2E8F0",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px rgba(11, 31, 58, 0.08)",
        lift: "0 18px 40px rgba(11, 31, 58, 0.12)",
      },
      maxWidth: {
        site: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
