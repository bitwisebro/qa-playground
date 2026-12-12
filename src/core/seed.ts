/**
 * Deterministic pseudo-randomness.
 *
 * Every list on this site is generated from a fixed seed so runs are identical
 * on every machine. Never use Math.random() in module code: a flaky fixture is
 * a bug in the site, not a lesson.
 */
export type Rng = () => number

export function mulberry32(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function intBetween(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

export function pickOne<T>(rng: Rng, items: readonly T[]): T {
  const item = items[Math.floor(rng() * items.length)]
  if (item === undefined) {
    throw new Error('pickOne called with an empty list')
  }
  return item
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1))
    const a = copy[index]
    const b = copy[swap]
    if (a === undefined || b === undefined) continue
    copy[index] = b
    copy[swap] = a
  }
  return copy
}

export function sequence(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index)
}
