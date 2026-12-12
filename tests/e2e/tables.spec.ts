import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

function visibleRowIds(page: import('@playwright/test').Page) {
  return page.locator('[data-testid^="row-"]')
}

test.describe('tables lab', () => {
  test('@smoke shows the first page of fifty-seven rows', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await expect(page.getByTestId('tables-summary')).toHaveText('Showing 1 to 10 of 57')
    await expect(visibleRowIds(page)).toHaveCount(10)
    await expect(page.getByTestId('row-SKU-0001')).toBeVisible()
    await expect(page.getByTestId('page-status')).toHaveText('Page 1 of 6')
  })

  test('sorts by price and marks only the active header', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('sort-price').click()
    await expect(page.getByRole('columnheader', { name: 'Price' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )

    const prices = await visibleRowIds(page)
      .locator('td:nth-child(5)')
      .allInnerTexts()
    const numbers = prices.map((value) => Number(value.replace('$', '')))
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))

    await page.getByTestId('sort-name').click()
    expect(
      await page.getByRole('columnheader', { name: 'Price' }).getAttribute('aria-sort'),
    ).toBeNull()
    await expect(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
  })

  test('filters by category and reports the new total', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('tables-category').selectOption('Hardware')
    const summary = await page.getByTestId('tables-summary').innerText()
    expect(summary).toMatch(/^Showing 1 to \d+ of \d+$/)
    expect(summary).not.toContain('of 57')

    const rows = visibleRowIds(page)
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)
    for (let index = 0; index < count; index += 1) {
      await expect(rows.nth(index)).toContainText('Hardware')
    }
  })

  test('paginates and reports the visible range', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('page-next').click()
    await expect(page.getByTestId('tables-summary')).toHaveText('Showing 11 to 20 of 57')
    await expect(page.getByTestId('row-SKU-0011')).toBeVisible()

    await page.getByTestId('page-prev').click()
    await expect(page.getByTestId('tables-summary')).toHaveText('Showing 1 to 10 of 57')
  })

  test('archives selected rows and drops the total', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await expect(page.getByTestId('archive-selected')).toBeDisabled()
    await page.getByTestId('select-SKU-0001').check()
    await page.getByTestId('select-SKU-0002').check()
    await expect(page.getByTestId('archive-selected')).toBeEnabled()
    await page.getByTestId('archive-selected').click()

    await expect(page.getByTestId('tables-summary')).toContainText('of 55')
    await expect(page.getByTestId('row-SKU-0001')).toHaveCount(0)

    await page.reload()
    await expect(page.getByTestId('tables-summary')).toContainText('of 55')
  })

  test('edits stock inline and persists it across a reload', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('edit-stock-SKU-0001').click()
    await page.getByTestId('stock-input-SKU-0001').fill('999')
    await page.getByTestId('stock-save-SKU-0001').click()

    await expect(page.getByTestId('stock-SKU-0001')).toHaveText('999')

    await page.reload()
    await expect(page.getByTestId('stock-SKU-0001')).toHaveText('999')
  })

  test('rejects an invalid stock value and keeps editing', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('edit-stock-SKU-0001').click()
    await page.getByTestId('stock-input-SKU-0001').fill('-4')
    await page.getByTestId('stock-save-SKU-0001').click()

    await expect(page.getByTestId('stock-error')).toHaveText(
      'Enter a stock count between 0 and 9999.',
    )
    await expect(page.getByTestId('stock-input-SKU-0001')).toBeVisible()
  })

  test('searching nonsense replaces the table with the empty state', async ({ page }) => {
    await openFresh(page, ROUTES.tables)

    await page.getByTestId('tables-search').fill('zzzz-no-match')
    await expect(page.getByTestId('tables-empty')).toHaveText('No rows match those filters.')
    await expect(page.getByTestId('tables-grid')).toHaveCount(0)
    await expect(visibleRowIds(page)).toHaveCount(0)
  })
})
