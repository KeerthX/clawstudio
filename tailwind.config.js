// CommonJS format
module.exports = {
  content: ['./renderer/**/*.{html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#181818',
          surface: '#252526',
          border: '#333333',
          'border-input': '#3e3e42',
          text: '#e0e0e0',
          muted: '#888888',
          dim: '#cccccc',
          orange: '#f97316',
          purple: '#a855f7',
          green: '#4ade80',
          blue: '#60a5fa',
          yellow: '#eab308',
          folder: '#dcb67a',
        },
      },
      fontFamily: {
        mono: ['Consolas', 'Monaco', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
