/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0066ff',
          hover: '#0052cc',
          foreground: '#ffffff'
        },
        surface: {
          DEFAULT: '#ffffff',
          muted: '#f4f4f5'
        },
        border: '#e4e4e7'
      },
      borderRadius: {
        md: '0.375rem',
        lg: '0.5rem'
      }
    }
  }
}
