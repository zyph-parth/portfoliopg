/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#04040A',
        surface: '#0D0D1A',
        'surface-2': '#141428',
        cyan: '#00F5FF',
        magenta: '#FF006E',
        lime: '#ADFF2F',
        'text-primary': '#E8E8F0',
        'text-muted': '#5A5A8A',
      },
      fontFamily: {
        heading: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        body: ['Outfit', 'sans-serif'],
      },
      animation: {
        glitch: 'glitch 3s infinite',
        float: 'float 6s ease-in-out infinite',
        scan: 'scan 8s linear infinite',
        pulse_slow: 'pulse 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
