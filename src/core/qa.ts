import { listDataKeys, readDataSnapshot, type DataSnapshotEntry } from './storage'

/**
 * Stable automation surface exposed on window.
 *
 * Tests should not have to know how to clear storage; they call
 *   await page.evaluate(() => window.qa.reset())
 * and get the list of keys that were removed.
 */
export const QA_VERSION = '1.0'

export interface QaBridge {
  version: string
  reset: () => string[]
  keys: () => string[]
  snapshot: () => DataSnapshotEntry[]
}

declare global {
  interface Window {
    qa?: QaBridge
  }
}

export function installQaBridge(reset: () => string[]): void {
  if (typeof window === 'undefined') return
  window.qa = {
    version: QA_VERSION,
    reset,
    keys: listDataKeys,
    snapshot: readDataSnapshot,
  }
}
