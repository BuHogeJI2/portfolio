/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{css,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Inter Tight', 'Inter', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: 'rgb(var(--paper) / <alpha-value>)',
        content: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          muted: 'rgb(var(--muted) / <alpha-value>)',
        },
        control: 'rgb(var(--control) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        accent: 'rgb(var(--signal) / <alpha-value>)',
      },
      borderRadius: { control: '2px' },
    },
  },
  plugins: [],
};
