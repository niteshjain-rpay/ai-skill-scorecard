import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f0f1a',
      },
      fontWeight: {
        black: '900',
      },
    },
  },
  plugins: [],
};

export default config;
