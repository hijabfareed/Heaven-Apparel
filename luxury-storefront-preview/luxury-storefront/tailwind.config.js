// tailwind.config.js
// PURPOSE: our design system lives here. Every colour, font and shadow we use in
// class names (e.g. bg-ivory, text-champagne, font-serif) is defined once below,
// so changing the brand look means editing this one file.

/** @type {import('tailwindcss').Config} */
export default {
  // Tailwind scans these files for class names and only generates CSS for the ones it finds.
  content: ['./index.html', './src/**/*.{js,jsx}'],

  // Bootstrap's Accordion animates with a class called "collapse".
  // Tailwind also has a utility called "collapse" (visibility: collapse) which would
  // hide the accordion body. Blocking it here stops the two libraries clashing.
  blocklist: ['collapse'],

  theme: {
    extend: {
      colors: {
        charcoal: { DEFAULT: '#1d1b19', soft: '#2b2825', muted: '#5c5751' },
        ivory: { DEFAULT: '#f8f4ec', deep: '#efe8db', card: '#fbf9f4' },
        champagne: { DEFAULT: '#c2a46f', light: '#dcc9a3', dark: '#9c7f4c' },
        blush: '#e9d6cc',
        sale: '#9b2c2c',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        brand: ['"Tenor Sans"', 'Inter', 'sans-serif'], // wordmark + big hero type
        script: ['"Great Vibes"', 'cursive'], // handwritten collection names in the hero
      },
      letterSpacing: {
        luxe: '0.25em',
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(29, 27, 25, 0.18)',
      },
      aspectRatio: {
        portrait: '3 / 4',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s linear infinite',
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
}
