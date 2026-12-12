import { expect, test } from '@playwright/test'
import { ROUTES, openFresh, resetViaBridge } from './helpers'

test.describe('shell and navigation', () => {
  test('@smoke overview renders with every module listed', async ({ page }) => {
    await openFresh(page)

    await expect(page.getByRole('heading', { level: 1, name: 'QA Playground' })).toBeVisible()
    await expect(page.locator('[data-testid^="module-"]')).toHaveCount(15)
    await expect(page.getByTestId('module-forms')).toContainText('Forms Lab')
    await expect(page.getByTestId('module-forms')).toContainText('custom validation')
  })

  test('navigates to the forms lab and back to the overview', async ({ page }) => {
    await openFresh(page)

    const primaryNav = page.getByRole('navigation', { name: 'Primary' })
    await primaryNav.getByRole('link', { name: 'Forms Lab' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Forms Lab' })).toBeVisible()

    await primaryNav.getByRole('link', { name: 'Overview' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'QA Playground' })).toBeVisible()
  })

  test('renders a module from a direct link', async ({ page }) => {
    await openFresh(page, ROUTES.forms)

    await expect(page.getByTestId('contact-form')).toBeVisible()
    await expect(page.getByTestId('form-submit')).toBeEnabled()
  })

  test('unknown routes render the not found page', async ({ page }) => {
    await openFresh(page, 'does-not-exist')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('That page does not exist')
    await page.getByTestId('not-found-home').click()
    await expect(page.getByRole('heading', { level: 1, name: 'QA Playground' })).toBeVisible()
  })

  test('theme choice survives a reload', async ({ page }) => {
    await openFresh(page)

    const toggle = page.getByTestId('theme-toggle')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })

  test('reset control reports what it cleared and empties storage', async ({ page }) => {
    await openFresh(page, ROUTES.forms)

    await page.getByTestId('field-name').fill('Ada Lovelace')
    await page.getByTestId('field-email').fill('ada@example.com')
    await page.getByTestId('field-message').fill('A message long enough to validate.')
    await page.getByTestId('field-terms').check()
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('submission-item')).toHaveCount(1)

    await page.getByTestId('reset-playground').click()

    await expect(page.getByTestId('reset-status')).toHaveText('Cleared 1 stored key')
    await expect(page.getByTestId('submissions-empty')).toBeVisible()

    const keys = await page.evaluate(() => Object.keys(window.localStorage))
    expect(keys.filter((key) => key.startsWith('qap:data:'))).toEqual([])
    expect(keys).toContain('qap:pref:theme')
  })

  test('window.qa.reset() clears data but keeps preferences', async ({ page }) => {
    await openFresh(page, ROUTES.forms)

    await page.getByTestId('field-name').fill('Grace Hopper')
    await page.getByTestId('field-email').fill('grace@example.com')
    await page.getByTestId('field-message').fill('A message long enough to validate.')
    await page.getByTestId('field-terms').check()
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('submission-item')).toHaveCount(1)

    await page.getByTestId('theme-toggle').click()
    const cleared = await resetViaBridge(page)
    expect(cleared).toEqual(['forms-submissions'])

    await expect(page.getByTestId('submissions-empty')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})
