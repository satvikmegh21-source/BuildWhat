/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#09090B',
        surface: '#111114',
        'surface-hover': '#16161A',
        border: '#27272A',
        'border-strong': '#3F3F46',
        ink: '#FAFAFA',
        muted: '#A1A1AA',
        accent: '#6366F1',
        'accent-hover': '#818CF8',
        signal: '#10B981',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 0 0 1px rgba(39, 39, 42, 0.9), 0 8px 24px -16px rgba(0, 0, 0, 0.85)',
        'card-hover': '0 0 0 1px rgba(99, 102, 241, 0.45), 0 12px 32px -16px rgba(9, 9, 11, 0.95)',
        drawer: '-24px 0 64px -16px rgba(0, 0, 0, 0.78)',
      },
    },
  },
  plugins: [],
};
