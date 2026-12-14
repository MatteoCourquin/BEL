/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        black: '#333333',
        white: '#ffffff',
        gold: '#a7904a',
        // Same hue, darkened to reach 4.5:1 on white (WCAG AA) for text and solid buttons.
        'gold-dark': '#85733b',
        gray: '#DBE1EA',
      },
      padding: {
        'x-default': 'clamp(20px, 8vw, 100px)',
        'y-default': 'clamp(20px, 8vh, 100px)',
      },
      margin: {
        'x-default': 'clamp(20px, 8vw, 100px)',
        'y-default': 'clamp(20px, 8vh, 100px)',
      },
      height: {
        'screen-header': 'calc(100vh - 90px)',
      },
      spacing: {
        'x-default': 'clamp(20px, 8vw, 100px)',
        'y-default': 'clamp(20px, 8vh, 100px)',
      },
      borderRadius: {
        small: '8px',
        medium: '14px',
      },
      maxWidth: {
        default: '1280px',
      },
      minHeight: {
        'screen-header': 'calc(100vh - 90px)',
      },
    },
  },
  plugins: [],
};
