/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        okta: {
          50:  '#e6f3fc',
          100: '#c0dcf7',
          200: '#8ec2f1',
          300: '#5aa7ea',
          400: '#2e91e5',
          500: '#007dc1',
          600: '#006db0',
          700: '#005a96',
          800: '#004a7d',
          900: '#00297a',
          950: '#001d5e',
        },
        brand: {
          react:   '#61dafb',
          angular: '#dd0031',
          vue:     '#42b983',
          next:    '#000000',
          node:    '#339933',
          spring:  '#6db33f',
          dotnet:  '#512bd4',
          widget:  '#007dc1',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'okta': '0 4px 14px 0 rgba(0, 125, 193, 0.25)',
        'card': '0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
