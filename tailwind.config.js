/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Keep in sync with src/constants/theme.ts
      colors: {
        maroon: {
          DEFAULT: '#741b2b',
          dark: '#54121e',
        },
        gold: '#d6b36a',
        ink: '#262326',
        muted: '#6f6870',
        line: '#e9e3e4',
        canvas: '#f5f3f2',
      },
    },
  },
  plugins: [],
};
