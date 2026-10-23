// ---------------------------------------------------------------------------
// postcss.config.js
// Tells Vite to run Tailwind (generates our utility classes) and Autoprefixer
// (adds vendor prefixes for older browsers) on every CSS file.
// ---------------------------------------------------------------------------
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
