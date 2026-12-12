import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('api lab', () => {
  test('@smoke loads the users fixture with a status and latency', async ({ page }) => {
    await openFresh(page, ROUTES.api)

    await page.getByTestId('api-send').click()
    await expect(page.getByTestId('api-loading')).toBeVisible()
    await expect(page.getByTestId('api-status')).toHaveText('200', { timeout: 5000 })
    await expect(page.getByTestId('api-latency')).toHaveText('400 ms')

    const body = JSON.parse(await page.getByTestId('api-body').innerText()) as {
      users: Array<Record<string, unknown>>
      count: number
    }
    expect(body.count).toBe(5)
    expect(body.users).toHaveLength(5)
    expect(Object.keys(body.users[0] ?? {}).sort()).toEqual(['email', 'id', 'name', 'role'])
  })

  test('loads the products fixture', async ({ page }) => {
    await openFresh(page, ROUTES.api)

    await page.getByTestId('api-endpoint').selectOption('products')
    await page.getByTestId('api-send').click()
    await expect(page.getByTestId('api-status')).toHaveText('200', { timeout: 5000 })

    const body = JSON.parse(await page.getByTestId('api-body').innerText()) as {
      products: unknown[]
      count: number
    }
    expect(body.count).toBe(4)
    expect(body.products).toHaveLength(4)
  })

  test('simulates a 404 with a labelled body', async ({ page }) => {
    await openFresh(page, ROUTES.api)

    await page.getByTestId('api-simulate').selectOption('404')
    await page.getByTestId('api-send').click()
    await expect(page.getByTestId('api-status')).toHaveText('404', { timeout: 5000 })

    const body = JSON.parse(await page.getByTestId('api-body').innerText()) as {
      error: string
      simulated: boolean
    }
    expect(body.error).toBe('Not found')
    expect(body.simulated).toBe(true)
  })

  test('simulates a 500 with a server error body', async ({ page }) => {
    await openFresh(page, ROUTES.api)

    await page.getByTestId('api-simulate').selectOption('500')
    await page.getByTestId('api-send').click()
    await expect(page.getByTestId('api-status')).toHaveText('500', { timeout: 5000 })
    await expect(page.getByTestId('api-body')).toContainText('Internal server error')
  })
})
