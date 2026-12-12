import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('network and errors', () => {
  test('@smoke loads the fixture and reports five users', async ({ page }) => {
    await openFresh(page, ROUTES.network)

    await page.getByTestId('network-load').click()
    await expect(page.getByTestId('network-loading')).toBeVisible()
    await expect(page.getByTestId('network-state')).toHaveText('loaded', { timeout: 6000 })
    await expect(page.getByTestId('network-count')).toHaveText('5 users')
    await expect(page.getByTestId('network-attempts')).toHaveText('1 attempt')
    await expect(page.getByTestId('network-users').locator('li')).toHaveCount(5)
  })

  test('the server error path names the failure and offers retry', async ({ page }) => {
    await openFresh(page, ROUTES.network)

    await page.getByTestId('network-mode').selectOption('error')
    await page.getByTestId('network-load').click()

    await expect(page.getByTestId('network-state')).toHaveText('error', { timeout: 6000 })
    await expect(page.getByTestId('network-message')).toHaveText(
      'The server returned an error. Retry the request.',
    )
    await expect(page.getByTestId('network-retry')).toBeVisible()

    await page.getByTestId('network-retry').click()
    await expect(page.getByTestId('network-state')).toHaveText('error', { timeout: 6000 })
    await expect(page.getByTestId('network-attempts')).toHaveText('2 attempts')
  })

  test('the offline path has its own message', async ({ page }) => {
    await openFresh(page, ROUTES.network)

    await page.getByTestId('network-mode').selectOption('offline')
    await page.getByTestId('network-load').click()

    await expect(page.getByTestId('network-state')).toHaveText('offline', { timeout: 6000 })
    await expect(page.getByTestId('network-message')).toHaveText(
      'You appear to be offline. Check the connection and retry.',
    )
  })

  test('the timeout path is distinct from a generic failure', async ({ page }) => {
    await openFresh(page, ROUTES.network)

    await page.getByTestId('network-mode').selectOption('timeout')
    await page.getByTestId('network-load').click()

    await expect(page.getByTestId('network-loading')).toBeVisible()
    await expect(page.getByTestId('network-state')).toHaveText('timeout', { timeout: 8000 })
    await expect(page.getByTestId('network-message')).toHaveText(
      'The request timed out after 1.5 seconds.',
    )
  })

  test('an intercepted payload changes what the UI renders', async ({ page }) => {
    await page.route('**/api/users.json', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          users: [
            { id: 1, name: 'Stub One', email: 'one@example.com', role: 'admin' },
            { id: 2, name: 'Stub Two', email: 'two@example.com', role: 'member' },
          ],
          count: 2,
        }),
      }),
    )

    await openFresh(page, ROUTES.network)
    await page.getByTestId('network-load').click()

    await expect(page.getByTestId('network-state')).toHaveText('loaded', { timeout: 6000 })
    await expect(page.getByTestId('network-count')).toHaveText('2 users')
    await expect(page.getByTestId('network-users')).toContainText('Stub One')
  })

  test('an aborted request falls back to the offline path', async ({ page }) => {
    await page.route('**/api/users.json', (route) => route.abort())

    await openFresh(page, ROUTES.network)
    await page.getByTestId('network-load').click()

    await expect(page.getByTestId('network-state')).toHaveText('offline', { timeout: 6000 })
    await expect(page.getByTestId('network-message')).toContainText('offline')
  })
})
