import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('web elements', () => {
  test('@smoke the busy button disables and recovers', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    const button = page.getByTestId('busy-button')
    await expect(button).toBeEnabled()
    await button.click()
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(page.getByTestId('busy-state')).toHaveText('Busy')

    await expect(button).toBeEnabled({ timeout: 4000 })
    await expect(page.getByTestId('busy-state')).toHaveText('Ready')
  })

  test('the tooltip appears on keyboard focus and hides on blur', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    await page.getByTestId('tooltip-trigger').focus()
    await expect(page.getByTestId('tooltip')).toBeVisible()

    await page.keyboard.press('Tab')
    await expect(page.getByTestId('tooltip')).toHaveCount(0)
  })

  test('tabs expose selection and switch the panel', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    await expect(page.getByTestId('tab-overview')).toHaveAttribute('aria-selected', 'true')
    await page.getByTestId('tab-activity').click()

    await expect(page.getByTestId('tab-activity')).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('tab-overview')).toHaveAttribute('aria-selected', 'false')
    await expect(page.getByTestId('tab-panel')).toContainText('activity panel')
  })

  test('the modal takes focus and Escape returns it', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    await page.getByTestId('modal-open').click()
    await expect(page.getByTestId('modal')).toBeVisible()
    await expect(page.getByTestId('modal-close')).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('modal')).toHaveCount(0)
    await expect(page.getByTestId('modal-open')).toBeFocused()
  })

  test('the progress bar reaches 100', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    await page.getByTestId('progress-start').click()
    await expect(page.getByTestId('progress')).toHaveAttribute('aria-valuenow', '100', {
      timeout: 6000,
    })
    await expect(page.getByTestId('progress-value')).toHaveText('100%')
  })

  test('the context menu opens on right click and closes on Escape', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    await page.getByTestId('context-area').click({ button: 'right' })
    await expect(page.getByTestId('context-menu')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('context-menu')).toHaveCount(0)
  })

  test('the confirm dialog reports both answers', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByTestId('confirm-button').click()
    await expect(page.getByTestId('elements-notice')).toHaveText('Record deleted.')

    page.once('dialog', (dialog) => dialog.dismiss())
    await page.getByTestId('confirm-button').click()
    await expect(page.getByTestId('elements-notice')).toHaveText('Deletion cancelled.')
  })

  test('the alert dialog is handled without changing the notice', async ({ page }) => {
    await openFresh(page, ROUTES.elements)

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByTestId('alert-button').click()
    await expect(page.getByTestId('elements-notice')).toHaveText('No interaction yet.')
  })
})
