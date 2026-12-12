export type Tier = 1 | 2 | 3 | 4

export interface PlaygroundModule {
  slug: string
  title: string
  tier: Tier
  summary: string
  skills: string[]
  path: string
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
    summary:
      'Text, email, radio, select, textarea and checkbox inputs with custom validation, exact error messages and persisted submissions.',
    skills: ['locator', 'assert', 'data', 'a11y'],
    path: '/modules/forms',
  },
  {
    slug: 'auth',
    title: 'Auth and Session',
    tier: 1,
    summary:
      'Register and sign in against local storage, attempt lockout, a protected route guard and two account roles.',
    skills: ['locator', 'assert', 'state', 'data'],
    path: '/modules/auth',
  },
  {
    slug: 'tables',
    title: 'Tables Lab',
    tier: 1,
    summary:
      'Fifty-seven seeded rows with sorting, search, category filters, pagination, row selection, bulk archive and inline edit.',
    skills: ['locator', 'assert', 'state', 'data'],
    path: '/modules/tables',
  },
  {
    slug: 'locators',
    title: 'Locator Hell',
    tier: 2,
    summary:
      'Duplicate button names, nested repeats, a hidden duplicate, padded labels and ids that change on every render. A toggle reveals the intended selector.',
    skills: ['locator'],
    path: '/modules/locators',
  },
  {
    slug: 'async',
    title: 'Async and Waits',
    tier: 2,
    summary:
      'Declared delays, skeleton states, a polling counter, debounced search, an auto-dismissing toast and double submit protection.',
    skills: ['wait', 'assert', 'flaky'],
    path: '/modules/async',
  },
  {
    slug: 'elements',
    title: 'Web Elements',
    tier: 2,
    summary:
      'Busy button, tooltip, tabs, modal focus management, progress bar, context menu and the only native browser dialogs on the site.',
    skills: ['locator', 'wait', 'assert', 'a11y'],
    path: '/modules/elements',
  },
  {
    slug: 'frames',
    title: 'Frames and Shadow DOM',
    tier: 2,
    summary:
      'Same-origin iframe, a nested iframe, an open shadow root component and slotted content.',
    skills: ['locator', 'assert', 'wait'],
    path: '/modules/frames',
  },
  {
    slug: 'crud',
    title: 'CRUD App',
    tier: 3,
    summary:
      'Create, read, update and delete notes with filters, inline edit, single-step undo, empty states and persistence across reloads.',
    skills: ['assert', 'data', 'state'],
    path: '/modules/crud',
  },
  {
    slug: 'drag-drop',
    title: 'Drag and Drop',
    tier: 3,
    summary:
      'HTML5 drag and drop between zones, a reorderable list with keyboard alternatives, and canvas clicks at explicit coordinates.',
    skills: ['locator', 'assert', 'a11y', 'flaky'],
    path: '/modules/drag-drop',
  },
  {
    slug: 'files',
    title: 'Files and Data',
    tier: 3,
    summary:
      'Upload with type and size validation plus preview, CSV export, JSON download and clipboard copy.',
    skills: ['assert', 'data'],
    path: '/modules/files',
  },
  {
    slug: 'api',
    title: 'API Lab',
    tier: 3,
    summary:
      'Fixture-backed endpoints with documented contracts, a request explorer with simulated failures, and writable CRUD through a local mock server.',
    skills: ['api', 'network', 'assert', 'data'],
    path: '/modules/api',
  },
  {
    slug: 'a11y',
    title: 'Accessibility Lab',
    tier: 4,
    summary:
      'A keyboard-only widget, focus order, and a labelled set of defects that automated accessibility checks must catch.',
    skills: ['a11y', 'assert'],
    path: '/modules/a11y',
  },
  {
    slug: 'responsive',
    title: 'Responsive and Layout',
    tier: 4,
    summary:
      'Breakpoint dependent navigation, an inert off-canvas panel, an overflow container and a viewport-only control.',
    skills: ['viewport', 'assert'],
    path: '/modules/responsive',
  },
  {
    slug: 'network',
    title: 'Network and Errors',
    tier: 4,
    summary:
      'Simulated slow, failing and offline requests with a retry path, designed for interception and route stubbing practice.',
    skills: ['network', 'wait', 'state', 'flaky'],
    path: '/modules/network',
  },
  {
    slug: 'bug-zone',
    title: 'Bug Zone',
    tier: 4,
    summary:
      'Twelve seeded defects with a public catalogue and expected-failure tests, for practising triage and known-bug annotations.',
    skills: ['assert', 'flaky', 'data'],
    path: '/modules/bug-zone',
  },
]

export const READY_COUNT = MODULES.length
