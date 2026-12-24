/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
    "./src/context/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--theme-primary)",
        secondary: "var(--theme-secondary)",
        accent: "var(--theme-accent)",
        surface: "var(--theme-surface)",
        "surface-alt": "var(--theme-surface-alt)",
        "theme-bg": "var(--theme-bg)",
        "theme-text": "var(--theme-text)",
        "theme-heading": "var(--theme-heading)",
        "theme-header": "var(--theme-header)",
        "theme-header-text": "var(--theme-header-text)",
        "theme-footer": "var(--theme-footer)",
        "theme-footer-text": "var(--theme-footer-text)",
        "theme-btn": "var(--theme-btn)",
        "theme-btn-text": "var(--theme-btn-text)",
        "theme-btn-hover": "var(--theme-btn-hover)",
        "theme-border": "var(--theme-border)",
      },
      fontFamily: {
        sans: ["var(--theme-font-family)", "system-ui", "sans-serif"],
        display: ["var(--theme-heading-font)", "var(--theme-font-family)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        theme: "var(--theme-radius)",
      },
    },
  },
  plugins: [],
};
