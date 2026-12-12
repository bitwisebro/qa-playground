import { intBetween, mulberry32, pickOne, sequence } from '../../core/seed'

export type Category = 'Hardware' | 'Software' | 'Services' | 'Training' | 'Accessories'

export const CATEGORIES: Category[] = [
  'Hardware',
  'Software',
  'Services',
  'Training',
  'Accessories',
]

export interface Product {
  sku: string
  name: string
  category: Category
  price: number
  stock: number
}

const ADJECTIVES = [
  'Compact',
  'Rugged',
  'Modular',
  'Silent',
  'Portable',
  'Precision',
  'Everyday',
  'Advanced',
  'Essential',
  'Reinforced',
]

const NOUNS = [
  'Keyboard',
  'Docking Station',
  'Monitor Arm',
  'Cable Kit',
  'Test Runner',
  'Load Generator',
  'Fixture Set',
  'Report Suite',
  'Capture Card',
  'Sensor Pack',
]

/**
 * Fifty-seven rows from a fixed seed. The seed is part of the contract: a change
 * to it changes every expected value, so change it deliberately.
 */
function buildRows(): Product[] {
  const rng = mulberry32(20260101)
  return sequence(57).map((index) => {
    const adjective = pickOne(rng, ADJECTIVES)
    const noun = pickOne(rng, NOUNS)
    const category = pickOne(rng, CATEGORIES)
    return {
      sku: `SKU-${String(index + 1).padStart(4, '0')}`,
      name: `${adjective} ${noun}`,
      category,
      price: intBetween(rng, 9, 499),
      stock: intBetween(rng, 0, 120),
    }
  })
}

export const BASE_ROWS: Product[] = buildRows()

export function statusFor(stock: number): string {
  if (stock === 0) return 'Backorder'
  if (stock < 15) return 'Low stock'
  return 'In stock'
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`
}

export type SortKey = 'name' | 'price' | 'stock'
export type SortDirection = 'asc' | 'desc'

export function sortRows(
  rows: Product[],
  key: SortKey,
  direction: SortDirection,
): Product[] {
  const copy = [...rows]
  copy.sort((left, right) => {
    const a = left[key]
    const b = right[key]
    let comparison = 0
    if (typeof a === 'number' && typeof b === 'number') {
      comparison = a - b
    } else {
      comparison = String(a).localeCompare(String(b))
    }
    return direction === 'asc' ? comparison : -comparison
  })
  return copy
}
