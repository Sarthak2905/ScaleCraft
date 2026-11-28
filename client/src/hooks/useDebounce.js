import { useEffect, useState } from 'react'

// Returns `value` only after it stops changing for `delay` ms (search boxes: 1 request, not 1 per key)
export const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}
