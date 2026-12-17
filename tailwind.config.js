/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        obsidian: '#070709',
        surface: '#101014',
        elevated: '#17171d',
        crimson: '#e50914',
        gold: '#d4af37',
      },
      scale: {
        106: '1.06',
        107: '1.07',
      },
      spacing: {
        18: '4.5rem',
      },
      opacity: {
        6: '0.06',
        7: '0.07',
        8: '0.08',
        12: '0.12',
        14: '0.14',
        15: '0.15',
        18: '0.18',
        22: '0.22',
        92: '0.92',
        98: '0.98',
      },
    },
  },
  plugins: [],
}
