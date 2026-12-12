export type Severity = 'high' | 'medium' | 'low'

export interface Defect {
  id: string
  title: string
  severity: Severity
  area: string
  summary: string
  expected: string
}

/**
 * The known defects catalogue. The Bug Zone page and its reference spec both read
 * from this file, so a defect cannot exist on the page and be missing here.
 */
export const DEFECTS: Defect[] = [
  {
    id: 'QA-001',
    title: 'Double click creates two orders',
    severity: 'high',
    area: 'Async and Waits',
    summary: 'The Place order button is not disabled quickly enough, so a second click creates a duplicate.',
    expected: 'One click, one order. The button disables for 900 ms.',
  },
  {
    id: 'QA-002',
    title: 'Total ignores the discount',
    severity: 'high',
    area: 'Bug Zone demo',
    summary: 'The order total multiplies price by quantity but never subtracts the discount.',
    expected: '$180.00 for 2 x $100.00 with a $20.00 discount.',
  },
  {
    id: 'QA-003',
    title: 'Search matches archived rows',
    severity: 'medium',
    area: 'Tables Lab',
    summary: 'Archived rows still appear in filtered results until the filter is reset.',
    expected: 'Archived rows never match a search.',
  },
  {
    id: 'QA-004',
    title: 'Pagination skips the last page',
    severity: 'medium',
    area: 'Tables Lab',
    summary: 'The Next button disables one page early when the total is an exact multiple of ten.',
    expected: 'The last page is reachable for any total.',
  },
  {
    id: 'QA-005',
    title: 'Dates render in US format',
    severity: 'low',
    area: 'Responsive and Layout',
    summary: 'The wide table renders 2026-01-04 as 01/04/2026 regardless of locale.',
    expected: 'An unambiguous format, or a locale-aware one.',
  },
  {
    id: 'QA-006',
    title: 'Password rule text is wrong',
    severity: 'low',
    area: 'Auth and Session',
    summary: 'The hint says six characters while validation requires eight.',
    expected: 'The hint and the validation rule say the same thing.',
  },
  {
    id: 'QA-007',
    title: 'Archive cannot be undone',
    severity: 'medium',
    area: 'Tables Lab',
    summary: 'Bulk archive removes rows immediately, with no undo and no confirmation.',
    expected: 'A reversible action, or a confirmation step.',
  },
  {
    id: 'QA-008',
    title: 'Toast covers the mobile navigation',
    severity: 'medium',
    area: 'Async and Waits',
    summary: 'At 390 px the toast overlaps the header for its full four second life.',
    expected: 'Messages never cover primary navigation.',
  },
  {
    id: 'QA-009',
    title: 'Save stays enabled on an empty title',
    severity: 'low',
    area: 'CRUD App',
    summary: 'The save button is clickable with an empty title; it fails only after the click.',
    expected: 'The primary action is disabled until the form is valid.',
  },
  {
    id: 'QA-010',
    title: 'Filter count is stale after deletion',
    severity: 'medium',
    area: 'CRUD App',
    summary: 'The Done count keeps the deleted note until another action re-renders the list.',
    expected: 'Counts update in the same render as the list.',
  },
  {
    id: 'QA-011',
    title: 'CSV export loses accented characters',
    severity: 'low',
    area: 'Files and Data',
    summary: 'The export omits a byte order mark, so some spreadsheets misread UTF-8 names.',
    expected: 'Accented characters survive a round trip.',
  },
  {
    id: 'QA-012',
    title: 'Session expires on reload',
    severity: 'high',
    area: 'Auth and Session',
    summary: 'The session is held in memory in one build, so a reload signs the user out.',
    expected: 'The session survives a reload until sign out or reset.',
  },
]

export function defectsBySeverity(): Record<Severity, Defect[]> {
  return {
    high: DEFECTS.filter((defect) => defect.severity === 'high'),
    medium: DEFECTS.filter((defect) => defect.severity === 'medium'),
    low: DEFECTS.filter((defect) => defect.severity === 'low'),
  }
}
