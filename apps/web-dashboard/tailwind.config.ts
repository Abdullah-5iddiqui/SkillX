import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        iba: {
          navy: "#122838",
          dark: "#122838",
          light: "#173A52",
          teal: "#173A52",
          gold: "#8A6A3B",
          beige: "#E4D1AF",
          sand: "#EDD8BD",
          cream: "#EBDAC5",
          taupe: "#E9DCCF",
          slate: "#F6F1EB"
        },
        primary: {
          DEFAULT: "#122838",
          hover: "#173A52",
          light: "#173A52"
        },
        accent: {
          DEFAULT: "#173A52",
          hover: "#122838"
        },
        gold: {
          DEFAULT: "#E4D1AF",
          light: "#EDD8BD"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"]
      }
    },
  },
  plugins: [],
};

export default config;
