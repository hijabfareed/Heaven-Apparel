// Small colour helpers used by the procedural fabric drawings.
// WHY: every product only stores ONE base colour (e.g. "#7A1F33").
// To draw a believable textile we need a darker and a lighter tone of it,
// so we derive them here instead of storing three colours per product.

// "#7A1F33" -> [122, 31, 51]
export function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  // >> shifts bits right, & 255 keeps the last 8 bits: this unpacks R, G, B
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Mix a hex colour toward a target [r,g,b] by `amt` (0 = unchanged, 1 = target)
function mix(hex, target, amt) {
  const rgb = hexToRgb(hex)
  const out = rgb.map((c, i) => Math.round(c + (target[i] - c) * amt))
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`
}

// shade('#7A1F33', 0.3)  -> 30% lighter
// shade('#7A1F33', -0.3) -> 30% darker
export function shade(hex, amt) {
  return amt >= 0 ? mix(hex, [255, 255, 255], amt) : mix(hex, [0, 0, 0], -amt)
}

// Perceived brightness 0..1. We use it to decide whether embroidery
// thread should be light (on dark cloth) or dark (on light cloth).
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

// Turn any string (a product id) into a stable number.
// The same product always gets the same print pattern: no randomness,
// so the drawing doesn't change between renders.
export function hashString(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0
  }
  return h
}
