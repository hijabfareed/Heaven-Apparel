// ---------------------------------------------------------------------------
// tailwind.config.js
// DESIGN TOKENS for Heaven Apparel. Every colour, font and shadow lives here,
// so changing the brand look = editing this one file.
//   ivory  -> warm cream page backgrounds (100/200 = deeper creams)
//   blush  -> soft rose-sand section backgrounds
//   maroon -> primary brand colour (buttons, links, footer)
//   gold   -> soft accent (highlights, ornaments, hover states)
//   ink    -> warm dark text colours
// Fonts: Cinzel (brand name), Marcellus (headings), Tenor Sans (hero text),
// Jost (body) and Allura (handwritten accents).
// ---------------------------------------------------------------------------
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: '#FBF6EE', 100: '#F5ECDF', 200: '#EADCCB' },
        blush: { DEFAULT: '#F3E4DB', 200: '#E9CFC3' },
        maroon: { DEFAULT: '#6B1D2A', 700: '#4A1019', 600: '#842A3B', 500: '#9C3A4D', 50: '#F8ECEE' },
        gold: { DEFAULT: '#B8924F', 400: '#D2B27A', 600: '#946F34', 50: '#F8EFDD' },
        ink: { DEFAULT: '#2A1A1D', soft: '#5E4A4D', muted: '#93807F' },
        sale: '#B8322A',
      },
      fontFamily: {
        serif: ['Marcellus', 'Georgia', 'serif'], // headings, product names
        sans: ['Jost', 'system-ui', 'sans-serif'], // body text
        logo: ['Cinzel', 'Georgia', 'serif'], // small Roman-capital labels
        brand: ['"Cinzel Decorative"', 'Cinzel', 'Georgia', 'serif'], // the "Heaven Apparel" wordmark (flourished capitals)
        hero: ['"Tenor Sans"', 'system-ui', 'sans-serif'], // big "SHOP NOW" text
        script: ['Allura', 'cursive'], // handwritten accents
      },
      letterSpacing: { luxe: '0.14em' },
      boxShadow: {
        soft: '0 14px 34px -14px rgba(74, 16, 25, 0.35)',
        drawer: '-20px 0 50px -20px rgba(0, 0, 0, 0.35)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        slideLeft: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        slideRight: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(0)' } },
        kenBurns: { '0%': { transform: 'scale(1.1)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'slide-left': 'slideLeft 0.3s ease-out both',
        'slide-right': 'slideRight 0.3s ease-out both',
        'ken-burns': 'kenBurns 7s ease-out both',
      },
    },
  },
  plugins: [],
};
