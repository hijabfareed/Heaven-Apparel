// hooks/useLocalStorage.js
// PURPOSE: a custom hook that works exactly like useState, but also saves the
// value in the browser's localStorage so it survives a page refresh.
//
// DATA FLOW: CartContext and WishlistContext call useLocalStorage('key', []).
// React state drives the UI; every change is mirrored into localStorage.
//
// A "custom hook" is just a function whose name starts with "use" and that
// calls other hooks. It lets several components share the same logic.
import { useEffect, useState } from 'react'

export default function useLocalStorage(key, initialValue) {
  // useState(fn): when you pass a FUNCTION, React runs it only on the first
  // render ("lazy initial state"). We use that to read localStorage just once
  // instead of on every render.
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      // localStorage only stores strings, so we JSON.parse it back into an array/object.
      return saved !== null ? JSON.parse(saved) : initialValue
    } catch {
      // Private browsing or corrupted data: fall back to the starting value.
      return initialValue
    }
  })

  // useEffect(fn, [deps]) runs AFTER React updates the screen, and again whenever
  // something in the dependency array changes. Here: whenever "value" changes,
  // write the new value to localStorage. Saving is a "side effect", which is
  // exactly what useEffect is for.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be full or blocked; the app still works without saving.
    }
  }, [key, value])

  // Return the same [value, setter] pair that useState returns.
  return [value, setValue]
}
