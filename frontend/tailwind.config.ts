import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: '#2563EB',   // Blue
          violet: '#7C3AED',    // Violet
          success: '#10B981',   // Mint
          warning: '#D97706',
        },
        surface: {
          bg: 'var(--bw-bg)',
          card: 'var(--bw-card)',
          elevated: 'var(--bw-elevated)',
          border: 'var(--bw-border)',
        },
        ink: {
          primary: 'var(--bw-text)',
          muted: 'var(--bw-muted)',
        },
      },
    },
  },
  plugins: [],
};

export default config;
