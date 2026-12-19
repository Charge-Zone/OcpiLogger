/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#15212B',
          sidebar: '#151B24',
          header: '#1B2A38',
          surface: '#1B2A38',
          container: '#1B2A38',
          card: '#1B2A38',
          th: '#202F3D',
          row: '#18232F',
          input: '#1B2A38',
          elevated: '#202F3D',
          hover: '#263644',
          active: '#263644',
        },
        border: {
          DEFAULT: '#364655',
          subtle: '#2A3A49',
          hover: '#465969',
          focus: '#FF1E2D',
        },
        ink: {
          primary: '#F5F7FA',
          secondary: '#AAB7C4',
          muted: '#8493A1',
        },
        brand: {
          red: '#FF1E2D',
          'red-hover': '#E01927',
        },
        accent: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
          subtle: '#3B82F626',
          text: '#60A5FA',
        },
        danger: {
          DEFAULT: '#FCA5A5',
          bg: '#4A2528',
          text: '#FCA5A5',
        },
        success: {
          DEFAULT: '#86EFAC',
          bg: '#173D2B',
          text: '#86EFAC',
        },
        error: {
          DEFAULT: '#FCA5A5',
          bg: '#4A2528',
          text: '#FCA5A5',
        },
        warning: {
          DEFAULT: '#FCD34D',
          bg: '#42351B',
          text: '#FCD34D',
        },
        method: {
          get: '#3B82F6',
          post: '#34D399',
          put: '#FBBF24',
          patch: '#A78BFA',
          delete: '#F87171',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"IBM Plex Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'monospace',
        ],
      },
      fontSize: {
        xxs: ['0.6875rem', { lineHeight: '1rem' }],
        xs: ['0.75rem', { lineHeight: '1.15rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['0.9375rem', { lineHeight: '1.375rem' }],
        lg: ['1.125rem', { lineHeight: '1.5rem' }],
        xl: ['1.375rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
      },
      boxShadow: {
        panel: '0 0 0 1px rgba(54, 70, 85, 0.6), 0 12px 32px -12px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
