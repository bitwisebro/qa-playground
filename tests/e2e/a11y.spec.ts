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
