import { useCallback, useEffect, useRef } from 'react'

/**
 * A single settable timeout that clears itself on unmount.
 *
 * Modules with declared delays use this so a test that navigates away mid-wait
 * never leaks a timer into the next page.
 */
export function useTimeout(): (callback: () => void, ms: number) => void {
  const ref = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (ref.current !== null) window.clearTimeout(ref.current)
    },
    [],
  )

  return useCallback((callback: () => void, ms: number) => {
    if (ref.current !== null) window.clearTimeout(ref.current)
    ref.current = window.setTimeout(callback, ms)
  }, [])
}
