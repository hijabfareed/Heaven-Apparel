// ---------------------------------------------------------------------------
// tailwind.config.js
// DESIGN TOKENS for Heaven Apparel. Every colour, font and shadow lives here,
// so changing the brand look = editing this one file.
//   ivory    -> page backgrounds (warm off-white)
//   emerald  -> primary brand colour (buttons, links, footer)
//   gold     -> soft accent (highlights, sale tags, underline details)
//   ink      -> text colours
// ---------------------------------------------------------------------------
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: '#FBF8F2', 100: '#F6F1E7', 200: '#EDE5D4' },
        emerald: { DEFAULT: '#0F4C3A', 700: '#0B3B2D', 600: '#146149', 500: '#1C7A5B', 50: '#E8F1ED' },
        gold: { DEFAULT: '#B8975A', 400: '#CDB07A', 600: '#9A7B42', 50: '#F7F1E4' },
        ink: { DEFAULT: '#1D1B19', soft: '#57524B', muted: '#8C867C' },
        sale: '#A12B2B',
      },
      fontFamily: {
        // Headings: elegant serif. Body: clean sans.
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { luxe: '0.18em' },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(29, 27, 25, 0.25)',
        drawer: '-20px 0 50px -20px rgba(0, 0, 0, 0.35)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        slideLeft: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        slideRight: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(0)' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'slide-left': 'slideLeft 0.3s ease-out both',
        'slide-right': 'slideRight 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
