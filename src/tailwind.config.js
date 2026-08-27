/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./renderer/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        apple: {
          bg: 'rgba(245, 245, 247, 0.72)',
          darkBg: 'rgba(28, 28, 30, 0.75)',
          blue: '#0071E3',
          lightBlue: '#34AADC',
          card: 'rgba(255, 255, 255, 0.65)',
          darkCard: 'rgba(44, 44, 46, 0.65)',
          border: 'rgba(255, 255, 255, 0.25)',
          darkBorder: 'rgba(255, 255, 255, 0.1)'
        }
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'SF Pro Text'",
          "'SF Pro Display'",
          "'Segoe UI'",
          "Roboto",
          "'PingFang SC'",
          "'Hiragino Sans GB'",
          "'Microsoft YaHei'",
          "sans-serif"
        ]
      },
      backdropBlur: {
        'xs': '2px',
        '2xl': '32px',
        '3xl': '48px',
      },
      animation: {
        'ripple': 'ripple 3s cubic-bezier(0, 0.2, 0.8, 1) infinite',
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        pulseSubtle: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
