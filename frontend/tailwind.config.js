/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0B0F14',
        surface: '#141A22',
        'surface-alt': '#1B222C',
        'border-lane': '#2A323D',
        'text-primary': '#E8ECF1',
        'text-muted': '#7C8798',
        signal: {
          red: '#FF5A4E',
          amber: '#FFB020',
          green: '#34D399',
        },
        'route-blue': '#4C8DFF',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
      },
    },
  },
  plugins: [],
}
