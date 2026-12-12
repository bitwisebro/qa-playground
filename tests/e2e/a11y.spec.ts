import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('overview has no detectable WCAG 2.2 AA violations', async ({ page }) => {
  await openFresh(page)

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

  expect(results.violations).toEqual([])
})

test('forms lab has no detectable WCAG 2.2 AA violations', async ({ page }) => {
  await openFresh(page, ROUTES.forms)

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

  expect(results.violations).toEqual([])
})

test('forms lab stays clean while showing validation errors', async ({ page }) => {
  await openFresh(page, ROUTES.forms)
  await page.getByTestId('form-submit').click()
  await expect(page.getByTestId('error-name')).toBeVisible()

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

  expect(results.violations).toEqual([])
})

/**
 * The accessibility lab is the only page allowed to fail, and its own spec
 * asserts exactly the four catalogued rules. Every other page is clean.
 */
const CLEAN_ROUTES = [
  ['challenges', ROUTES.challenges],
  ['auth', ROUTES.auth],
  ['account guard', ROUTES.account],
  ['tables', ROUTES.tables],
  ['locators', ROUTES.locators],
  ['async', ROUTES.async],
  ['elements', ROUTES.elements],
  ['frames', ROUTES.frames],
  ['crud', ROUTES.crud],
  ['drag and drop', ROUTES.dragDrop],
  ['files', ROUTES.files],
  ['api', ROUTES.api],
  ['responsive', ROUTES.responsive],
  ['network', ROUTES.network],
  ['bug zone', ROUTES.bugZone],
  ['about', ROUTES.about],
] as const

for (const [name, route] of CLEAN_ROUTES) {
  test(`${name} page has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await openFresh(page, route)

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        targets: violation.nodes.map((node) => node.target.join(' ')),
      })),
    ).toEqual([])
  })
}
