import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'
import { DEFECTS, defectsBySeverity } from '../../src/modules/bug-zone/defects'

test.describe('bug zone', () => {
  test('@smoke the page renders the full catalogue', async ({ page }) => {
    await openFresh(page, ROUTES.bugZone)

    const cards = page.locator('[data-defect-id]')
    await expect(cards).toHaveCount(DEFECTS.length)

    const renderedIds = await cards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('data-defect-id')).sort(),
    )
    expect(renderedIds).toEqual(DEFECTS.map((defect) => defect.id).sort())
  })

  test('severity counts match the catalogue', async ({ page }) => {
    await openFresh(page, ROUTES.bugZone)

    const grouped = defectsBySeverity()
    await expect(page.getByTestId('bug-count-high')).toHaveText(String(grouped.high.length))
    await expect(page.getByTestId('bug-count-medium')).toHaveText(String(grouped.medium.length))
    await expect(page.getByTestId('bug-count-low')).toHaveText(String(grouped.low.length))
    await expect(page.getByTestId('bug-count-total')).toHaveText(String(DEFECTS.length))
  })

  test('known defect: the total ignores the discount', async ({ page }) => {
    // Passes while QA-002 exists and starts failing once the defect is fixed.
    test.fail()

    await openFresh(page, ROUTES.bugZone)
    await expect(page.getByTestId('bug-total')).toHaveText('$180.00')
  })

  test('the demo ships the documented wrong total', async ({ page }) => {
    await openFresh(page, ROUTES.bugZone)
    await expect(page.getByTestId('bug-total')).toHaveText('$190.00')
  })
})
