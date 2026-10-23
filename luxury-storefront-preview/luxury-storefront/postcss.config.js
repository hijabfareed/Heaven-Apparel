// postcss.config.js
// PURPOSE: Vite runs every CSS file through PostCSS.
// - tailwindcss turns the @tailwind directives + class names we use into real CSS.
// - autoprefixer adds vendor prefixes (-webkit- etc.) so styles work in older browsers.
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
