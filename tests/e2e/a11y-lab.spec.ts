import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test.describe('accessibility lab', () => {
  test('@smoke reports exactly the four catalogued rules', async ({ page }) => {
    await openFresh(page, ROUTES.a11y)

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    const rules = results.violations.map((violation) => violation.id).sort()

    expect(rules).toEqual(['button-name', 'image-alt', 'label', 'link-name'])
  })

  test('the keyboard listbox follows arrow and jump keys', async ({ page }) => {
    await openFresh(page, ROUTES.a11y)

    const list = page.getByTestId('a11y-listbox')
    await list.focus()
    await expect(page.getByTestId('a11y-selected')).toHaveText('Selected: Alpha')

    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('a11y-selected')).toHaveText('Selected: Charlie')
    await expect(page.getByTestId('a11y-option-2')).toHaveAttribute('aria-selected', 'true')

    await page.keyboard.press('End')
    await expect(page.getByTestId('a11y-selected')).toHaveText('Selected: Echo')
    await page.keyboard.press('Home')
    await expect(page.getByTestId('a11y-selected')).toHaveText('Selected: Alpha')
  })

  test('focus order follows the visual order', async ({ page }) => {
    await openFresh(page, ROUTES.a11y)

    await page.getByTestId('a11y-focus-start').click()
    await expect(page.getByTestId('a11y-focus-1')).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(page.getByTestId('a11y-focus-2')).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(page.getByTestId('a11y-focus-3')).toBeFocused()
  })

  test('each defect block declares the rule it triggers', async ({ page }) => {
    await openFresh(page, ROUTES.a11y)

    const blocks = page.locator('[data-rule]')
    await expect(blocks).toHaveCount(4)

    const rules = await blocks.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('data-rule')),
    )
    expect(rules.sort()).toEqual(['button-name', 'image-alt', 'label', 'link-name'])
  })
})
