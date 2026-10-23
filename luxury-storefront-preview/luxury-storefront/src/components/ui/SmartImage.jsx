// components/ui/SmartImage.jsx
// PURPOSE: an <img> that (1) lazy-loads, (2) fades in once loaded with a
// shimmering skeleton underneath, and (3) swaps to an elegant placeholder if
// the photo URL fails. Every photo on the site goes through this component.
//
// DATA FLOW: parent passes src + alt (from the data files) -> we track
// "loaded" and "failed" in state -> the class names and src change accordingly.
import { useState } from 'react'
import { placeholderImage } from '../../utils/images'

// fallbackLabel: text drawn on the placeholder if the photo fails (defaults to alt;
// pass "" on banners that already show their own heading).
export default function SmartImage({ src, alt, className = '', eager = false, fallbackLabel, ...rest }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  // Fade in smoothly, unless the parent already set its own transition (for
  // example a hover zoom), because two transition classes would cancel out.
  const fade = className.includes('transition') ? '' : 'transition-opacity duration-500'

  return (
    <img
      /* If the photo failed, show the generated placeholder instead. */
      src={failed ? placeholderImage(fallbackLabel ?? alt) : src}
      alt={alt}
      /* "lazy" = the browser downloads it only when it is about to scroll into view. */
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        setFailed(true)
        setLoaded(true)
      }}
      className={`${className} ${loaded ? 'opacity-100' : 'skeleton opacity-90'} ${fade}`}
      {...rest}
    />
  )
}
