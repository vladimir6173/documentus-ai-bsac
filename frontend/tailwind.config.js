/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: false,
  content: [
    './src/**/*.{js,jsx,ts,tsx}', // Adjust if your files are elsewhere
  ],
  theme: {
    extend: {
      fontFamily: {
        rubik: ["Rubik", "sans-serif"],
        sans: ["Rubik", "sans-serif"],
      },
      colors: {
        "theme-dark-burgundy": "#4A1A1A",
        "theme-burgundy": "#8B2635",
        "theme-light-burgundy": "#B83A4B",
        "theme-red": "#DC2626",
        "theme-white": "#FFFFFF",
        "theme-black": "#000000",
        "theme-gray": "#374151",
        "theme-light-gray": "#9CA3AF",
        "theme-bg-white": "#FFFFFF",
        "theme-bg-black": "#F9F5F4",
        "theme-text-black": "#18181b ",
        "theme-text-white": "#FFFFFF",
        "button-color": "#FF5C2C",
      },
      screens: {
        'sm': '640px',
        'md': '800px',
        'lg': '1024px',
        'xs': "350px",
        'xl': '1280px',
        '2xl': '1536px',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};