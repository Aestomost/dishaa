import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Disha brand
        bg: {
          DEFAULT: '#070914',
          elev: '#0c0f1f',
          card: '#10142a',
        },
        ink: {
          DEFAULT: '#e8ecf8',
          dim: '#9aa3bf',
          mute: '#5b6485',
        },
        line: '#1c2142',
        brand: {
          DEFAULT: '#7c5cff',
          glow: '#a78bff',
          deep: '#4f3fcf',
        },
        accent: {
          cyan: '#22d3ee',
          mint: '#34d399',
          amber: '#fbbf24',
          rose: '#fb7185',
        },
        signal: {
          bull: '#22c55e',
          bear: '#ef4444',
          flat: '#94a3b8',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      backgroundImage: {
        'mesh-glow':
          'radial-gradient(60% 50% at 20% 10%, rgba(124,92,255,0.18) 0%, rgba(7,9,20,0) 60%), radial-gradient(50% 40% at 80% 20%, rgba(34,211,238,0.10) 0%, rgba(7,9,20,0) 60%), radial-gradient(60% 60% at 50% 100%, rgba(167,139,255,0.10) 0%, rgba(7,9,20,0) 70%)',
        'grid-faint':
          'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
        'brand-gradient':
          'linear-gradient(135deg, #7c5cff 0%, #22d3ee 100%)',
      },
      backgroundSize: {
        grid: '32px 32px',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(124,92,255,0.25), 0 8px 40px -10px rgba(124,92,255,0.45)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 12px 32px -16px rgba(0,0,0,0.6)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
