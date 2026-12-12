import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { installQaBridge } from '../core/qa'
import { clearAllData } from '../core/storage'

interface ResetContextValue {
  /** Incremented on every reset. Used as a React key to remount module state. */
  resetKey: number
  reset: () => string[]
}

const ResetContext = createContext<ResetContextValue | null>(null)

/**
 * Clearing localStorage is not enough: mounted components still hold their
 * state in memory. Bumping resetKey remounts the routed subtree, so a reset
 * behaves exactly like a fresh page load without losing the current URL.
 */
export function ResetProvider({ children }: { children: ReactNode }) {
  const [resetKey, setResetKey] = useState(0)

  const reset = useCallback(() => {
    const cleared = clearAllData()
    setResetKey((key) => key + 1)
    return cleared
  }, [])

  useEffect(() => {
    installQaBridge(reset)
    return () => {
      delete window.qa
    }
  }, [reset])

  const value = useMemo(() => ({ resetKey, reset }), [resetKey, reset])

  return <ResetContext.Provider value={value}>{children}</ResetContext.Provider>
}

export function useReset(): ResetContextValue {
  const context = useContext(ResetContext)
  if (context === null) {
    throw new Error('useReset must be used inside ResetProvider')
  }
  return context
}
