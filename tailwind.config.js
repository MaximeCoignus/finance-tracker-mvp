module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}", // Scan all JS/TS/JSX/TSX files in src
    "./pages/**/*.{js,ts,jsx,tsx}", // If you have a pages folder outside src
    "./components/**/*.{js,ts,jsx,tsx}", // If you have a components folder
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
