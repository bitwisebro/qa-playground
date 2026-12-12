import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('frames and shadow DOM', () => {
  test('@smoke types inside the main iframe and uses its button', async ({ page }) => {
    await openFresh(page, ROUTES.frames)

    const frame = page.frameLocator('[data-testid="iframe-main"]')
    await frame.getByTestId('frame-input').fill('Inside frame')
    await frame.getByTestId('frame-button').click()

    await expect(frame.getByTestId('frame-status')).toHaveText('Frame button clicked')
  })

  test('reaches the button inside the nested iframe', async ({ page }) => {
    await openFresh(page, ROUTES.frames)

    const nested = page
      .frameLocator('[data-testid="iframe-outer"]')
      .frameLocator('[data-testid="iframe-nested"]')
    await nested.getByTestId('nested-button').click()

    await expect(nested.getByTestId('nested-status')).toHaveText('Nested click received')
  })

  test('types into the open shadow root', async ({ page }) => {
    await openFresh(page, ROUTES.frames)

    await page.getByTestId('shadow-input').fill('Shadow value')
    await page.getByTestId('shadow-button').click()

    await expect(page.getByTestId('shadow-status')).toHaveText('Shadow received: Shadow value')
  })

  test('renders slotted light DOM content', async ({ page }) => {
    await openFresh(page, ROUTES.frames)

    await expect(page.getByTestId('slotted-content')).toBeVisible()
    await expect(page.getByTestId('slotted-content')).toHaveText(
      'Slotted content from the light DOM',
    )
  })

  test('reloading a frame clears its document state', async ({ page }) => {
    await openFresh(page, ROUTES.frames)

    const frame = page.frameLocator('[data-testid="iframe-reload"]')
    await frame.getByTestId('frame-input').fill('Temporary value')
    await expect(frame.getByTestId('frame-input')).toHaveValue('Temporary value')

    await page.getByTestId('frame-reload').click()
    await expect(frame.getByTestId('frame-input')).toHaveValue('')
  })
})
