import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--color-canvas) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-muted": "rgb(var(--color-surface-muted) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        "ink-muted": "rgb(var(--color-ink-muted) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        "accent-soft": "rgb(var(--color-accent-soft) / <alpha-value>)",
        "accent-ink": "rgb(var(--color-accent-ink) / <alpha-value>)",
        mineral: "rgb(var(--color-mineral) / <alpha-value>)",
        "mineral-soft": "rgb(var(--color-mineral-soft) / <alpha-value>)",
        ok: "rgb(var(--color-ok) / <alpha-value>)",
        "ok-soft": "rgb(var(--color-ok-soft) / <alpha-value>)",
        warn: "rgb(var(--color-warn) / <alpha-value>)",
        "warn-soft": "rgb(var(--color-warn-soft) / <alpha-value>)",
        err: "rgb(var(--color-err) / <alpha-value>)",
        "err-soft": "rgb(var(--color-err-soft) / <alpha-value>)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        serif: ['"Iowan Old Style"', '"Palatino Linotype"', "Georgia", "serif"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        card: "1rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(31, 36, 41, 0.05), 0 8px 24px -12px rgba(31, 36, 41, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
