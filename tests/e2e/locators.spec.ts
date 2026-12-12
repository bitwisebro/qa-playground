import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('locator hell', () => {
  test('@smoke reveals and hides the intended selectors', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    await expect(page.getByTestId('locator-reveal-list')).toHaveCount(0)
    await page.getByTestId('locators-reveal').click()
    await expect(page.getByTestId('locator-reveal-list')).toBeVisible()
    await expect(page.getByTestId('locator-reveal-list')).toContainText('getByTestId')

    await page.getByTestId('locators-reveal').click()
    await expect(page.getByTestId('locator-reveal-list')).toHaveCount(0)
  })

  test('clicks the delete button inside the second card only', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    await page.getByTestId('card-2').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByTestId('locators-action')).toHaveText(
      'Delete requested for Item two.',
    )
  })

  test('reaches the nested badge in the third card', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    await expect(page.getByTestId('card-3').getByTestId('card-3-badge')).toHaveText(
      'Nested badge',
    )
  })

  test('distinguishes the visible duplicate from the hidden one', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    await expect(page.getByTestId('duplicate-visible')).toBeVisible()
    await expect(page.getByTestId('duplicate-hidden')).toBeHidden()
  })

  test('matches the padded label after whitespace normalisation', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    const button = page.getByRole('button', { name: 'Save changes' })
    await expect(button).toBeVisible()
    await button.click()
    await expect(page.getByTestId('locators-action')).toHaveText('Whitespace button clicked.')
  })

  test('the dynamic id changes but the test id does not', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    const target = page.getByTestId('dynamic-target')
    const before = await target.getAttribute('id')

    await page.getByTestId('dynamic-rerender').click()
    const after = await target.getAttribute('id')

    expect(after).not.toBe(before)
    await expect(target).toBeVisible()
  })

  test('selects a row by its content instead of its position', async ({ page }) => {
    await openFresh(page, ROUTES.locators)

    const row = page
      .getByTestId('locator-row')
      .filter({ hasText: 'Orion' })
      .filter({ hasText: '31' })
    await expect(row).toHaveCount(1)
    await expect(row).toContainText('Orion')
    await expect(row).toContainText('31')
  })
})
