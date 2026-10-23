// utils/images.js
// PURPOSE: two tiny helpers for pictures.
//   1) unsplash(id, width) builds a resized Unsplash CDN link from a photo id, so the
//      data files only have to store the short id instead of a long URL.
//   2) placeholderImage(label) draws an elegant ivory/gold card as an SVG "data URL".
//      SmartImage.jsx shows it whenever a photo fails to load, so the site never
//      shows a broken-image icon.
//
// DATA FLOW: data/products.js + data/collections.js call unsplash() ->
// the URLs travel inside product objects -> SmartImage renders them and falls
// back to placeholderImage() on error.

// Build an Unsplash image URL. "auto=format" lets the CDN send WebP/AVIF when the
// browser supports it, "fit=crop" crops to the width we ask for, q=80 is quality.
export function unsplash(id, width = 900) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`
}

// Turn any text into a safe string for an SVG (escape & < > characters).
function escapeXml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Draw a portrait (3:4) placeholder with the product name in serif type.
// Pass an empty label ('') for big banners that already have their own text on top.
// encodeURIComponent makes the SVG safe to place inside a URL.
export function placeholderImage(label = 'Heaven Apparel') {
  // Only add the two text lines when there is a label to show.
  const text = label
    ? `<text x="300" y="390" font-family="Georgia, serif" font-size="44" fill="#1d1b19" text-anchor="middle">${escapeXml(label)}</text>
  <text x="300" y="440" font-family="Arial, sans-serif" font-size="14" letter-spacing="6" fill="#9c7f4c" text-anchor="middle">HEAVEN APPAREL</text>`
    : ''
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3ece0"/>
      <stop offset="1" stop-color="#e3d3bf"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#g)"/>
  <rect x="28" y="28" width="544" height="744" fill="none" stroke="#c2a46f" stroke-width="1.5"/>
  ${text}
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
