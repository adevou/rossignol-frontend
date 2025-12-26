import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // Rossignol Brand Colors
        primary: {
          DEFAULT: "#1a1a4e", // Bleu nuit
          foreground: "#ffffff",
          50: "#e8e8f4",
          100: "#c5c5e3",
          200: "#9f9fd0",
          300: "#7979bd",
          400: "#5c5caf",
          500: "#3f3fa1",
          600: "#383899",
          700: "#2f2f8f",
          800: "#262685",
          900: "#1a1a4e",
        },
        secondary: {
          DEFAULT: "#6b4de6", // Violet
          foreground: "#ffffff",
          50: "#f0ebfd",
          100: "#d9cefa",
          200: "#c0adf6",
          300: "#a78cf2",
          400: "#9473ef",
          500: "#8059ec",
          600: "#7851ea",
          700: "#6b4de6",
          800: "#5f44e3",
          900: "#4a35df",
        },
        accent: {
          DEFAULT: "#e91e8c", // Magenta
          foreground: "#ffffff",
          50: "#fde4f2",
          100: "#fabcde",
          200: "#f78fc8",
          300: "#f462b2",
          400: "#f140a1",
          500: "#ef1e90",
          600: "#e91e8c",
          700: "#df1a85",
          800: "#d5167e",
          900: "#c60f70",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
