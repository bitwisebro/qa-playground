export type Tier = 1 | 2 | 3 | 4

export type ModuleStatus = 'ready' | 'planned'

export interface PlaygroundModule {
  slug: string
  title: string
  tier: Tier
  status: ModuleStatus
  phase: string
  summary: string
  skills: string[]
  path?: string
}

export const TIER_TITLES: Record<Tier, string> = {
  1: 'Foundations',
  2: 'Locators and timing',
  3: 'Data and integration',
  4: 'Quality dimensions',
}

export const MODULES: PlaygroundModule[] = [
  {
    slug: 'forms',
    title: 'Forms Lab',
    tier: 1,
    status: 'ready',
    phase: 'P1',
    summary:
      'Text, email, radio, select, textarea and checkbox inputs with custom validation, exact error messages and persisted submissions.',
    skills: ['locator', 'assert', 'data', 'a11y'],
    path: '/modules/forms',
  },
  {
    slug: 'auth',
    title: 'Auth and Session',
    tier: 1,
    status: 'planned',
    phase: 'P1',
    summary:
      'Register and sign in against localStorage, attempt lockout, remember me, a protected route redirect and two roles.',
    skills: ['locator', 'assert', 'data', 'state'],
  },
  {
    slug: 'tables',
    title: 'Tables Lab',
    tier: 1,
    status: 'planned',
    phase: 'P1',
    summary:
      'Fifty seeded rows with sorting, search, filters, pagination, row selection, bulk actions and inline edit.',
    skills: ['locator', 'assert', 'data'],
  },
  {
    slug: 'locators',
    title: 'Locator Hell',
    tier: 2,
    status: 'planned',
    phase: 'P2',
    summary:
      'Duplicate text, dynamic ids, unstable class names, nested repeats and hidden duplicates. A toggle reveals the intended selector.',
    skills: ['locator'],
  },
  {
    slug: 'async',
    title: 'Async and Waits',
    tier: 2,
    status: 'planned',
    phase: 'P2',
    summary:
      'Declared 1500 ms render delay, skeleton states, a polling counter, auto-dismiss toast and double submit protection.',
    skills: ['wait', 'assert', 'flaky'],
  },
  {
    slug: 'elements',
    title: 'Web Elements',
    tier: 2,
    status: 'planned',
    phase: 'P2',
    summary:
      'Button states, tooltips, hover and context menus, tabs, accordion, date picker, modal, progress bar and the only native dialogs on the site.',
    skills: ['locator', 'wait', 'assert'],
  },
  {
    slug: 'frames',
    title: 'Frames and Shadow DOM',
    tier: 2,
    status: 'planned',
    phase: 'P2',
    summary:
      'Same-origin iframe, nested iframe, an open shadow root component and slotted content.',
    skills: ['locator', 'wait'],
  },
  {
    slug: 'crud',
    title: 'CRUD App',
    tier: 3,
    status: 'planned',
    phase: 'P3',
    summary:
      'Create, read, update and delete notes with filters, undo, empty states and persistence across reloads.',
    skills: ['assert', 'data', 'state'],
  },
  {
    slug: 'drag-drop',
    title: 'Drag and Drop',
    tier: 3,
    status: 'planned',
    phase: 'P3',
    summary:
      'HTML5 drag and drop, a pointer-based sortable list, a file drop zone and canvas clicks at explicit coordinates.',
    skills: ['locator', 'assert', 'flaky'],
  },
  {
    slug: 'files',
    title: 'Files and Data',
    tier: 3,
    status: 'planned',
    phase: 'P3',
    summary:
      'Upload with type and size validation plus preview, CSV export, JSON download and clipboard copy.',
    skills: ['assert', 'data'],
  },
  {
    slug: 'api',
    title: 'API Lab',
    tier: 3,
    status: 'planned',
    phase: 'P3',
    summary:
      'Fixture-backed endpoints with documented contracts, a request explorer, simulated 404 and 500 responses, and writable CRUD through a local mock server.',
    skills: ['api', 'assert', 'data'],
  },
  {
    slug: 'a11y',
    title: 'Accessibility Lab',
    tier: 4,
    status: 'planned',
    phase: 'P4',
    summary:
      'Keyboard-only widget, focus trap and focus order patterns, plus a labelled set of defects that axe must catch.',
    skills: ['a11y', 'assert'],
  },
  {
    slug: 'responsive',
    title: 'Responsive and Layout',
    tier: 4,
    status: 'planned',
    phase: 'P4',
    summary:
      'Breakpoint dependent navigation, off-canvas panel, overflow containment, sticky elements and a viewport-only control.',
    skills: ['viewport', 'assert'],
  },
  {
    slug: 'network',
    title: 'Network and Errors',
    tier: 4,
    status: 'planned',
    phase: 'P4',
    summary:
      'Simulated offline, timeout and retry flows, designed for request interception and route stubbing practice.',
    skills: ['network', 'wait', 'flaky'],
  },
  {
    slug: 'bug-zone',
    title: 'Bug Zone',
    tier: 4,
    status: 'planned',
    phase: 'P4',
    summary:
      'A catalogue of seeded defects with expected-failure tests, for practising triage and known-bug annotations.',
    skills: ['assert', 'flaky'],
  },
]

export const READY_COUNT = MODULES.filter((entry) => entry.status === 'ready').length
