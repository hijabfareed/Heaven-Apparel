// hooks/useSimulatedLoading.js
// PURPOSE: there is no real server yet, so data is available instantly. This
// hook pretends to "load" for a short moment so we can show skeleton loaders,
// exactly as we would while waiting for a real API. When you add a backend,
// replace it with your real loading state.
//
// DATA FLOW: Shop and Product pages call useSimulatedLoading(key). While it
// returns true they render <ProductCardSkeleton />, then the real cards.
import { useEffect, useState } from 'react'

export default function useSimulatedLoading(key, delay = 550) {
  const [loading, setLoading] = useState(true)

  // Runs on first render AND every time "key" changes (e.g. a new collection
  // slug in the URL), so each navigation shows the skeleton briefly.
  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), delay)
    // Cleanup: if the user navigates away before the timer ends, cancel it so
    // we never update state on a component that is no longer on screen.
    return () => clearTimeout(timer)
  }, [key, delay])

  return loading
}
