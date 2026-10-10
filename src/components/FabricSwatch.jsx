// ============================================================
// FabricSwatch: draws a textile as SVG from product DATA.
// ============================================================
// PURPOSE: the store has no photographs yet. Instead of grey placeholder boxes,
// every product draws itself from its own fields (colour, print type, number of
// pieces). When real photos arrive, swap this component for an <img> inside
// ProductCard and ProductPage: nothing else needs to change.
//
// HOW IT WORKS:
//  1. <defs> declares reusable PATTERNS (weave, block print, embroidery).
//     A pattern is a small tile the browser repeats to fill any shape.
//  2. A cloth "panel" is a rectangle filled with the weave pattern, then the
//     print pattern drawn over it, then an embroidery band near the hem.
//  3. variant="kit" shows the pieces of the suit (shirt, dupatta, trouser) as
//     overlapping panels. variant="cloth" fills the whole box with one cloth
//     (used by the home page hero bolts).
//
// WHY the id suffix (uid): SVG pattern ids are GLOBAL on the page. Without a
// unique id per product, every card would reuse the first card's pattern.

import { colors, fabricById } from '../data/products'
import { shade, luminance, hashString } from '../utils/color'

export default function FabricSwatch({ product, variant = 'kit', label }) {
  const uid = product.id.replace(/[^a-z0-9]/gi, '')
  const base = colors[product.color].hex
  const deep = shade(base, -0.28) // darker tone: weave lines, shadows
  const light = shade(base, 0.38) // lighter tone: printed motifs
  // Embroidery thread: gold on dark cloth, dark on light cloth, so it always shows
  const thread = luminance(base) > 0.6 ? shade(base, -0.55) : '#E6C98A'
  const motif = hashString(product.id) % 3 // which print: 0 dots, 1 floral, 2 diamond

  const printed = product.work.includes('Printed')
  const embroidered = product.work.includes('Embroidered')

  // ---- Pattern ids (made unique with uid) ----
  const weave = `weave-${uid}`
  const print = `print-${uid}`
  const emb = `emb-${uid}`
  const shadow = `shadow-${uid}`

  // ---- Which panels to draw (kit variant) ----
  // Each panel: where it sits (x, y), its size (w, h), a slight tilt (rot) and its role.
  const pieces = product.pieces ?? 1
  let panels
  if (product.category === 'shawl') {
    panels = [{ role: 'shawl', x: 22, y: 34, w: 256, h: 312, rot: 0 }]
  } else if (product.category === 'bottom') {
    panels = [{ role: 'trouser', x: 60, y: 26, w: 180, h: 328, rot: 0 }]
  } else if (pieces === 1) {
    panels = [{ role: 'shirt', x: 24, y: 24, w: 252, h: 332, rot: 0 }]
  } else if (pieces === 2) {
    panels = [
      { role: 'trouser', x: 112, y: 150, w: 170, h: 212, rot: 3 },
      { role: 'shirt', x: 16, y: 18, w: 210, h: 300, rot: -2 },
    ]
  } else {
    panels = [
      { role: 'trouser', x: 70, y: 214, w: 170, h: 150, rot: 1 },
      { role: 'dupatta', x: 156, y: 26, w: 128, h: 300, rot: 4 },
      { role: 'shirt', x: 12, y: 14, w: 190, h: 284, rot: -3 },
    ]
  }

  // Floral motif: 5 petals placed around a centre using a little trigonometry.
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const angle = (i / 5) * Math.PI * 2
    return { cx: 10 + Math.cos(angle) * 4.4, cy: 10 + Math.sin(angle) * 4.4 }
  })

  // One piece of cloth. `role` decides which decoration it gets.
  const renderPanel = (p, key) => {
    const showPrint = printed && p.role !== 'trouser'
    // Embroidery band sits near the bottom hem of shirts, dupattas and shawls
    const showBand = (embroidered && p.role !== 'trouser') || p.role === 'shawl'
    return (
      <g key={key} transform={`translate(${p.x} ${p.y}) rotate(${p.rot} ${p.w / 2} ${p.h / 2})`}>
        <rect width={p.w} height={p.h} rx="3" fill={`url(#${weave})`} filter={`url(#${shadow})`} />
        {showPrint && <rect width={p.w} height={p.h} rx="3" fill={`url(#${print})`} opacity={p.role === 'dupatta' ? 0.55 : 1} />}
        {showBand && (
          <g>
            <line x1="0" x2={p.w} y1={p.h - 52} y2={p.h - 52} stroke={thread} strokeWidth="1.4" />
            <rect y={p.h - 48} width={p.w} height="34" fill={`url(#${emb})`} />
            <line x1="0" x2={p.w} y1={p.h - 10} y2={p.h - 10} stroke={thread} strokeWidth="1.4" />
          </g>
        )}
        {/* Dupatta: thin thread border down both long edges */}
        {p.role === 'dupatta' && (
          <g stroke={thread} strokeWidth="1.2" opacity=".9">
            <line x1="6" x2="6" y1="0" y2={p.h} />
            <line x1={p.w - 6} x2={p.w - 6} y1="0" y2={p.h} />
          </g>
        )}
        {/* Shawl: a stripe band at the top plus fringe at the bottom */}
        {p.role === 'shawl' && (
          <g>
            <rect y="14" width={p.w} height="5" fill={deep} opacity=".55" />
            <rect y="24" width={p.w} height="2" fill={thread} opacity=".8" />
            {Array.from({ length: 26 }).map((_, i) => (
              <line key={i} x1={5 + i * 9.6} x2={5 + i * 9.6} y1={p.h} y2={p.h + 14} stroke={base} strokeWidth="2.2" strokeLinecap="round" />
            ))}
          </g>
        )}
        {/* Trouser: a plain hem stitch line so it reads as a separate piece */}
        {p.role === 'trouser' && (
          <line x1="8" x2={p.w - 8} y1={p.h - 14} y2={p.h - 14} stroke={thread} strokeWidth="1" strokeDasharray="4 3" opacity=".7" />
        )}
      </g>
    )
  }

  return (
    <svg
      viewBox="0 0 300 380"
      preserveAspectRatio={variant === 'cloth' ? 'xMidYMid slice' : 'xMidYMid meet'}
      className="swatch"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      <defs>
        {/* Weave: a 6x6 tile with faint horizontal and vertical threads */}
        <pattern id={weave} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={base} />
          <path d="M0 .5H6" stroke={deep} strokeOpacity=".08" />
          <path d="M.5 0V6" stroke={deep} strokeOpacity=".05" />
        </pattern>

        {/* Block print: one of three motifs chosen from the product id */}
        {motif === 0 && (
          <pattern id={print} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="5.5" cy="5.5" r="2.6" fill={light} opacity=".85" />
            <circle cx="16.5" cy="16.5" r="2.6" fill={light} opacity=".85" />
            <circle cx="16.5" cy="5.5" r="1" fill={deep} opacity=".7" />
            <circle cx="5.5" cy="16.5" r="1" fill={deep} opacity=".7" />
          </pattern>
        )}
        {motif === 1 && (
          <pattern id={print} width="40" height="40" patternUnits="userSpaceOnUse">
            {[
              { x: 0, y: 0, s: 1 },
              { x: 20, y: 20, s: 0.8 },
            ].map((f, i) => (
              <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
                {petals.map((pt, j) => (
                  <circle key={j} cx={pt.cx} cy={pt.cy} r="3.3" fill={light} opacity=".9" />
                ))}
                <circle cx="10" cy="10" r="1.8" fill={deep} />
              </g>
            ))}
          </pattern>
        )}
        {motif === 2 && (
          <pattern id={print} width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M15 3 L27 15 L15 27 L3 15 Z" fill="none" stroke={light} strokeWidth="1.5" opacity=".9" />
            <path d="M15 10 L20 15 L15 20 L10 15 Z" fill={light} opacity=".6" />
          </pattern>
        )}

        {/* Embroidery band: a wavy vine with small knots */}
        <pattern id={emb} width="20" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 17 Q5 7 10 17 T20 17" fill="none" stroke={thread} strokeWidth="1.5" />
          <circle cx="5" cy="24" r="1.6" fill={thread} />
          <circle cx="15" cy="10" r="1.6" fill={thread} />
        </pattern>

        <filter id={shadow} x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="1" dy="3" stdDeviation="3" floodColor="#141210" floodOpacity=".28" />
        </filter>
      </defs>

      {variant === 'cloth' ? (
        // Full-bleed cloth: no panels, the weave fills the whole drawing
        <g>
          <rect width="300" height="380" fill={`url(#${weave})`} />
          {printed && <rect width="300" height="380" fill={`url(#${print})`} />}
          {embroidered && (
            <g>
              {/* Band sits in the upper third so the bolt's text label (bottom) never covers it */}
              <rect y="96" width="300" height="34" fill={`url(#${emb})`} />
              <line x1="0" x2="300" y1="92" y2="92" stroke={thread} strokeWidth="1.4" />
              <line x1="0" x2="300" y1="134" y2="134" stroke={thread} strokeWidth="1.4" />
            </g>
          )}
          {/* Selvedge: the tight woven edges on both sides of a bolt */}
          <rect width="8" height="380" fill={deep} opacity=".35" />
          <rect x="292" width="8" height="380" fill={deep} opacity=".35" />
        </g>
      ) : (
        <g>
          {/* Soft studio backdrop in a very pale tint of the cloth colour */}
          <rect width="300" height="380" fill={shade(base, 0.86)} />
          {panels.map((p, i) => renderPanel(p, i))}
        </g>
      )}
    </svg>
  )
}
