import { useCallback, useState, type Dispatch, type SetStateAction } from 'react'
import { readData, writeData } from './storage'

/**
 * State that survives a reload and is cleared by the playground reset.
 *
 * The initial value is computed once, on mount, and only when the key is absent.
 * After a reset the routed tree is remounted, so the hook reads the now-empty
 * storage and starts clean.
 */
export function useStoredState<T>(
  key: string,
  makeInitial: () => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const stored = readData<T | undefined>(key, undefined)
    return stored === undefined ? makeInitial() : stored
  })

  const setStored = useCallback<Dispatch<SetStateAction<T>>>(
    (action) => {
      setValue((previous) => {
        const next =
          typeof action === 'function' ? (action as (current: T) => T)(previous) : action
        writeData(key, next)
        return next
      })
    },
    [key],
  )

  return [value, setStored]
}
