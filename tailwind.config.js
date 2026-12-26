/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#070B14',
        navy: {
          950: '#090F1D',
          900: '#0D1426',
          800: '#131C33',
          700: '#1A2644',
          600: '#243459',
        },
        charcoal: {
          900: '#101520',
          800: '#161D2B',
          700: '#1E2738',
        },
        electric: {
          400: '#5DA3FF',
          500: '#2F80FF',
          600: '#1A66E0',
        },
        neon: {
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          mint: '#10F5A0',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        accent: '0 0 24px rgba(47, 128, 255, 0.22)',
        success: '0 0 20px rgba(16, 245, 160, 0.20)',
      },
      backgroundImage: {
        'radial-electric': 'radial-gradient(ellipse at top, rgba(47, 128, 255, 0.14), transparent 55%)',
        'radial-neon': 'radial-gradient(ellipse at bottom right, rgba(16, 245, 160, 0.08), transparent 50%)',
      },
    },
  },
  plugins: [],
};
