// hooks/useScrolled.js
// PURPOSE: tells a component whether the page has been scrolled past a number
// of pixels. The Header uses it to switch from transparent to solid.
//
// DATA FLOW: browser "scroll" event -> setScrolled(true/false) -> Header re-renders.
import { useEffect, useState } from 'react'

export default function useScrolled(offset = 40) {
  // useState holds a value that, when changed, makes React re-render the component.
  const [scrolled, setScrolled] = useState(false)

  // useEffect with [offset]: attach the scroll listener once when the component
  // appears, and remove it when the component disappears (the "cleanup" function
  // we return). Without cleanup, listeners would pile up and leak memory.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset)
    onScroll() // check immediately in case the page loads already scrolled
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])

  return scrolled
}
