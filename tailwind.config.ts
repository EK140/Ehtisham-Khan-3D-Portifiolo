import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#080808', ember: '#E50F2D', flare: '#FF1F42' },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(18px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseRing: { '0%,100%': { opacity: '0.4' }, '50%': { opacity: '1' } },
      },
      animation: { rise: 'rise 0.6s cubic-bezier(0.22,1,0.36,1) both', pulseRing: 'pulseRing 2.4s ease-in-out infinite' },
    },
  },
  plugins: [],
};
export default config;
