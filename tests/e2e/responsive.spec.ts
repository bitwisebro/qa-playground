import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('responsive layout at 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 900 } })

  test('@smoke shows the desktop links and hides the narrow select', async ({ page }) => {
    await openFresh(page, ROUTES.responsive)

    await expect(page.locator('.responsive-desktop')).toBeVisible()
    await expect(page.getByTestId('responsive-mobile')).toBeHidden()
    await expect(page.getByTestId('viewport-only')).toBeHidden()
  })

  test('the off-canvas panel is inert until it opens', async ({ page }) => {
    await openFresh(page, ROUTES.responsive)

    const panel = page.getByTestId('responsive-panel')
    await expect(panel).toHaveJSProperty('inert', true)
    await expect(panel).toBeHidden()

    await page.getByTestId('panel-open').click()
    await expect(panel).toHaveJSProperty('inert', false)
    await expect(panel).toBeVisible()
    await expect(page.getByTestId('panel-open')).toHaveAttribute('aria-expanded', 'true')

    await page.getByTestId('panel-close').click()
    await expect(panel).toHaveJSProperty('inert', true)
    await expect(page.getByTestId('panel-open')).toHaveAttribute('aria-expanded', 'false')
  })

  test('the overflow container scrolls, not the page', async ({ page }) => {
    await openFresh(page, ROUTES.responsive)

    const metrics = await page.getByTestId('responsive-overflow').evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)

    const pageWidth = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(pageWidth.scrollWidth).toBe(pageWidth.clientWidth)
  })
})

test.describe('responsive layout at 500 px', () => {
  test.use({ viewport: { width: 500, height: 900 } })

  test('swaps to the narrow select and reveals the narrow-only panel', async ({ page }) => {
    await openFresh(page, ROUTES.responsive)

    await expect(page.locator('.responsive-desktop')).toBeHidden()
    await expect(page.getByTestId('responsive-mobile')).toBeVisible()
    await expect(page.getByTestId('viewport-only')).toBeVisible()

    await page.getByTestId('responsive-mobile').selectOption('reports')
    await expect(page.getByTestId('responsive-choice')).toHaveText('Selected section: reports')
  })

  test('keeps the document inside the viewport', async ({ page }) => {
    await openFresh(page, ROUTES.responsive)

    const width = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(width.scrollWidth).toBe(width.clientWidth)
  })
})
