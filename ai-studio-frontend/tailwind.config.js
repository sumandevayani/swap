/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#101314',
        panel: '#1A1E20',
        raised: '#22272A',
        hairline: '#2E3436',
        ink: '#EDEAE3',
        muted: '#8A9296',
        signal: '#E8A33D',
        cool: '#5B8C87',
        danger: '#C1554B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
