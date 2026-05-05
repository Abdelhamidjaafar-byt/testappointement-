/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1C3557',
        accent: '#E8702A',
        'accent-light': '#F5A66A',
        background: '#F5F7FA',
        surface: '#FFFFFF',
        'text-secondary': '#8A9BB0',
        border: '#E8EDF2',
      },
    },
  },
  plugins: [],
};
