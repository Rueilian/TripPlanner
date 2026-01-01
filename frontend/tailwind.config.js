/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 日式極簡風配色
        'minimalist': {
          'bg-light': '#FFFFFF',
          'bg-subtle': '#F5F5F5',
          'text-dark': '#000000',
          'text-main': '#333333',
          'text-muted': '#666666',
          'border-light': '#E0E0E0',
          'border-main': '#D0D0D0',
          'accent': '#2C2C2C',
        }
      },
      fontFamily: {
        'sans': ['"Noto Sans JP"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'xs': '2px',
        'sm': '4px',
      },
      spacing: {
        '3xs': '2px',
        '2xs': '4px',
        'xs': '8px',
        'sm': '12px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
      },
    },
  },
  plugins: [],
}
