import type { Page } from '@playwright/test'

/** Route relative to the app root. baseURL already ends with /qa-playground/. */
export const ROUTES = {
  hub: './',
  challenges: 'challenges',
  forms: 'modules/forms',
  auth: 'modules/auth',
  account: 'modules/auth/account',
  tables: 'modules/tables',
  locators: 'modules/locators',
  async: 'modules/async',
  elements: 'modules/elements',
  frames: 'modules/frames',
  crud: 'modules/crud',
  dragDrop: 'modules/drag-drop',
  files: 'modules/files',
  api: 'modules/api',
  a11y: 'modules/a11y',
  responsive: 'modules/responsive',
  network: 'modules/network',
  bugZone: 'modules/bug-zone',
  about: 'about',
} as const

/**
 * Opens a route with a clean localStorage so specs never inherit state from a
 * previous test in the same browser context.
 */
export async function openFresh(page: Page, route: string = ROUTES.hub): Promise<void> {
  await page.goto(route)
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
}

export interface ContactFormInput {
  name?: string
  email?: string
  gender?: 'female' | 'male' | 'other'
  subject?: 'general' | 'bug' | 'feature'
  message?: string
  acceptTerms?: boolean
}

/** Fills only the fields provided, leaving the rest untouched. */
export async function fillContactForm(page: Page, input: ContactFormInput): Promise<void> {
  if (input.name !== undefined) {
    await page.getByTestId('field-name').fill(input.name)
  }
  if (input.email !== undefined) {
    await page.getByTestId('field-email').fill(input.email)
  }
  if (input.gender !== undefined) {
    await page.getByTestId(`field-gender-${input.gender}`).check()
  }
  if (input.subject !== undefined) {
    await page.getByTestId('field-subject').selectOption(input.subject)
  }
  if (input.message !== undefined) {
    await page.getByTestId('field-message').fill(input.message)
  }
  if (input.acceptTerms !== undefined) {
    const terms = page.getByTestId('field-terms')
    if (input.acceptTerms) {
      await terms.check()
    } else {
      await terms.uncheck()
    }
  }
}

export const VALID_CONTACT = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'The reset control clears every stored key.',
  acceptTerms: true,
} as const

/** Calls the documented automation surface: window.qa.reset(). */
export async function resetViaBridge(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bridge = (window as unknown as { qa?: { reset: () => string[] } }).qa
    return bridge === undefined ? [] : bridge.reset()
  })
}
