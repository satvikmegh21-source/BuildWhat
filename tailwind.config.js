/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f0f0f0',
        surface: '#ffffff',
        ink: '#000000',
        muted: 'rgba(0, 0, 0, 0.62)',
        subtle: 'rgba(0, 0, 0, 0.42)',
        line: '#d0d0d0',
        lime: '#c4f041',
        'lime-light': '#e0f661',
        coral: '#fa8e66',
        apricot: '#f3bd77',
        sky: '#bce6fa',
        steel: '#9ec3d5',
        sage: '#aac2aa',
        'sage-ink': '#547354',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'Arial', 'system-ui', '-apple-system', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(0, 0, 0, 0.04)',
        elevated: '0 8px 36px rgba(0, 0, 0, 0.07)',
        drawer: '-20px 0 60px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
};
