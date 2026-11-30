/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        foreground: '#14243d',
        muted: '#edf3f5',
        'muted-foreground': '#657782',
        navy: {
          deep: '#0B1F33',
          primary: '#102A43',
        },
        cyan: {
          primary: '#21B6D7',
          secondary: '#57D5E9',
        },
        bg: '#F5FAFC',
        'soft-blue': '#EAF4F8',
        'text-primary': '#243B53',
        'text-secondary': '#627D98',
        white: '#FFFFFF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        manrope: ['Manrope', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        pjk: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(16, 42, 67, 0.08)',
        glass: '0 8px 32px -8px rgba(16, 42, 67, 0.12)',
        'cyan-glow': '0 0 40px -12px rgba(33, 182, 215, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}
