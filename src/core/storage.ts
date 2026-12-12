/**
 * Namespaced localStorage access.
 *
 * Two prefixes, on purpose:
 *   qap:data:<key>  playground data, wiped by the reset control and window.qa.reset()
 *   qap:pref:<key>  user preferences (theme), kept across a reset
 *
 * Every read is defensive: storage can be unavailable (private mode, blocked
 * cookies) and stored JSON can be stale or hand-edited.
 */

const DATA_PREFIX = 'qap:data:'
const PREF_PREFIX = 'qap:pref:'

function warn(scope: string, error: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[qa-playground] ${scope}`, error)
  }
}

function read<T>(prefix: string, key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(prefix + key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch (error) {
    warn(`could not read ${prefix}${key}`, error)
    return fallback
  }
}

function write(prefix: string, key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(prefix + key, JSON.stringify(value))
    return true
  } catch (error) {
    warn(`could not write ${prefix}${key}`, error)
    return false
  }
}

export function readData<T>(key: string, fallback: T): T {
  return read(DATA_PREFIX, key, fallback)
}

export function writeData<T>(key: string, value: T): boolean {
  return write(DATA_PREFIX, key, value)
}

export function readPref<T>(key: string, fallback: T): T {
  return read(PREF_PREFIX, key, fallback)
}

export function writePref<T>(key: string, value: T): boolean {
  return write(PREF_PREFIX, key, value)
}

export function listDataKeys(): string[] {
  if (typeof window === 'undefined') return []
  const keys: string[] = []
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (key !== null && key.startsWith(DATA_PREFIX)) {
        keys.push(key.slice(DATA_PREFIX.length))
      }
    }
  } catch (error) {
    warn('could not enumerate storage keys', error)
  }
  return keys.sort()
}

export interface DataSnapshotEntry {
  key: string
  value: unknown
}

export function readDataSnapshot(): DataSnapshotEntry[] {
  if (typeof window === 'undefined') return []
  return listDataKeys().map((key) => ({
    key,
    value: readData<unknown>(key, null),
  }))
}

export function clearAllData(): string[] {
  const cleared = listDataKeys()
  if (typeof window === 'undefined') return cleared
  for (const key of cleared) {
    try {
      window.localStorage.removeItem(DATA_PREFIX + key)
    } catch (error) {
      warn(`could not remove ${DATA_PREFIX}${key}`, error)
    }
  }
  return cleared
}
