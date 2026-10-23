// hooks/useDebounce.js
// PURPOSE: wait until the user stops typing before using what they typed.
// The search overlay uses it so results do not flicker on every key press.
//
// DATA FLOW: input value -> useDebounce(value, 250) -> debounced value updates
// 250 ms after the last key press -> results are filtered with it.
import { useEffect, useState } from 'react'

export default function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    // Start a timer each time "value" changes...
    const timer = setTimeout(() => setDebounced(value), delay)
    // ...and cancel the previous timer if another key is pressed first.
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
