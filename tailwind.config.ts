import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        hive: {
          primary: "#F59E0B",
          dark: "#0F172A",
          card: "#1E293B",
          muted: "#64748B",
        },
      },
    },
  },
  plugins: [],
};

export default config;
