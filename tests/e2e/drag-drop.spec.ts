import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('drag and drop', () => {
  test('@smoke moves a card with the keyboard alternative', async ({ page }) => {
    await openFresh(page, ROUTES.dragDrop)

    await expect(page.getByTestId('count-todo')).toHaveText('3')
    await expect(page.getByTestId('count-done')).toHaveText('3')

    await page.getByTestId('move-inspect-done').click()
    await expect(page.getByTestId('count-todo')).toHaveText('2')
    await expect(page.getByTestId('count-done')).toHaveText('4')
    await expect(page.getByTestId('zone-done').getByTestId('card-inspect')).toBeVisible()
  })

  test('zone membership survives a reload', async ({ page }) => {
    await openFresh(page, ROUTES.dragDrop)

    await page.getByTestId('move-totals-done').click()
    await expect(page.getByTestId('count-done')).toHaveText('4')

    await page.reload()
    await expect(page.getByTestId('count-todo')).toHaveText('2')
    await expect(page.getByTestId('count-done')).toHaveText('4')
    await expect(page.getByTestId('zone-done').getByTestId('card-totals')).toBeVisible()
  })

  test('reorders the list with the buttons', async ({ page }) => {
    await openFresh(page, ROUTES.dragDrop)

    const items = page.locator('[data-testid^="reorder-item-"]')
    await expect(items).toHaveCount(5)
    await expect(items.first()).toContainText('Alpha: smoke suite')

    await page.getByTestId('move-down-alpha').click()
    await expect(items.nth(0)).toContainText('Bravo: regression suite')
    await expect(items.nth(1)).toContainText('Alpha: smoke suite')

    await page.getByTestId('move-up-alpha').click()
    await expect(items.nth(0)).toContainText('Alpha: smoke suite')
  })

  test('reports canvas click coordinates', async ({ page }) => {
    await openFresh(page, ROUTES.dragDrop)

    await page.getByTestId('canvas').click({ position: { x: 60, y: 40 } })
    const result = await page.getByTestId('canvas-result').innerText()
    expect(result).toMatch(/^x=\d+, y=\d+$/)

    const [, x, y] = result.match(/^x=(\d+), y=(\d+)$/) ?? []
    expect(Number(x)).toBeGreaterThan(0)
    expect(Number(y)).toBeGreaterThan(0)
  })
})
