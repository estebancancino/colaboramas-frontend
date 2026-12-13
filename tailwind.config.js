/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Mismos colores que theme.js (lightTheme), para usarlos como clases (bg-primary-purple, ...)
      colors: {
        "primary-purple": "#6B31E8",
        "purple-light": "#A881FD",
        "primary-pink": "#E91E63",
        "pink-light": "#EC6895",
        "accent-blue": "#3188F2",
        "orange-light": "#FF9E66",
        "muted-foreground": "#EBEBEB",
        "dark-gray": "#404040",
      },
    },
  },
  plugins: [],
};
