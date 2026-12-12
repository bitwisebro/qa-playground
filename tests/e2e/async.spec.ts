import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('async and waits', () => {
  test('@smoke waits for the delayed panel', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('async-load').click()
    await expect(page.getByTestId('async-loading')).toBeVisible()
    await expect(page.getByTestId('async-panel')).toBeVisible({ timeout: 4000 })
    await expect(page.getByTestId('async-loading')).toHaveCount(0)
  })

  test('shows the skeleton before the profile arrives', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('async-profile-load').click()
    await expect(page.getByTestId('async-skeleton')).toBeVisible()
    await expect(page.getByTestId('async-profile')).toBeVisible({ timeout: 4000 })
    await expect(page.getByTestId('async-skeleton')).toHaveCount(0)
  })

  test('starts the polling counter and freezes it on stop', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('polling-start').click()
    await expect
      .poll(async () => Number(await page.getByTestId('polling-value').innerText()))
      .toBeGreaterThan(0)

    await page.getByTestId('polling-stop').click()
    const stopped = await page.getByTestId('polling-value').innerText()
    await page.waitForTimeout(1200)
    await expect(page.getByTestId('polling-value')).toHaveText(stopped)
  })

  test('the toast removes itself', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('toast-trigger').click()
    await expect(page.getByTestId('toast')).toBeVisible()
    await expect(page.getByTestId('toast')).toBeHidden({ timeout: 7000 })
  })

  test('the debounced search settles on the final query', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('async-search').fill('blu')
    await expect(page.getByTestId('async-results')).toHaveText('1 result for "blu"')
    await expect(page.getByTestId('async-result-list')).toContainText('Blueberry')
  })

  test('double submit protection allows one order per click window', async ({ page }) => {
    await openFresh(page, ROUTES.async)

    await page.getByTestId('order-submit').click()
    await expect(page.getByTestId('order-submit')).toBeDisabled()
    await expect(page.getByTestId('order-count')).toHaveText('1 order')

    await expect(page.getByTestId('order-submit')).toBeEnabled({ timeout: 4000 })
    await page.getByTestId('order-submit').click()
    await expect(page.getByTestId('order-count')).toHaveText('2 orders')
  })
})
