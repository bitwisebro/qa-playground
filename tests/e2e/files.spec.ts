import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { ROUTES, openFresh } from './helpers'

const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

test.describe('files and data', () => {
  test('@smoke uploads a valid image and shows the preview', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    await page.getByTestId('file-input').setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: PIXEL_PNG,
    })

    await expect(page.getByTestId('file-name')).toHaveText('pixel.png')
    await expect(page.getByTestId('file-size')).toHaveText(`${PIXEL_PNG.length} bytes`)
    await expect(page.getByTestId('file-preview')).toBeVisible()
  })

  test('rejects a text file by type', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    await page.getByTestId('file-input').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('not an image'),
    })

    await expect(page.getByTestId('file-error')).toHaveText('Choose a PNG or JPEG image.')
    await expect(page.getByTestId('file-preview')).toHaveCount(0)
  })

  test('rejects an oversized image', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    await page.getByTestId('file-input').setInputFiles({
      name: 'huge.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(600 * 1024),
    })

    await expect(page.getByTestId('file-error')).toHaveText('File must be 512 KB or smaller.')
    await expect(page.getByTestId('file-result')).toHaveCount(0)
  })

  test('removing the file clears the input and the preview', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    await page.getByTestId('file-input').setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: PIXEL_PNG,
    })
    await page.getByTestId('file-remove').click()

    await expect(page.getByTestId('file-preview')).toHaveCount(0)
    await expect(page.getByTestId('file-empty')).toBeVisible()
    const files = await page.getByTestId('file-input').evaluate(
      (input) => (input as HTMLInputElement).files?.length ?? 0,
    )
    expect(files).toBe(0)
  })

  test('downloads a CSV with the fixed header', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-csv').click(),
    ])

    expect(download.suggestedFilename()).toBe('stock-report.csv')
    const path = await download.path()
    expect(path).not.toBeNull()
    const content = readFileSync(path as string, 'utf8')
    expect(content.split('\n')[0]).toBe('sku,name,stock')
    expect(content.split('\n')).toHaveLength(6)
  })

  test('downloads JSON with five rows', async ({ page }) => {
    await openFresh(page, ROUTES.files)

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('download-json').click(),
    ])

    expect(download.suggestedFilename()).toBe('stock-report.json')
    const path = await download.path()
    const parsed = JSON.parse(readFileSync(path as string, 'utf8')) as unknown[]
    expect(parsed).toHaveLength(5)
  })

  test('copies the payload to the clipboard', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium only in CI')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await openFresh(page, ROUTES.files)

    await page.getByTestId('copy-payload').click()
    await expect(page.getByTestId('copy-status')).toHaveText('Copied to clipboard.')

    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toBe('{"event":"qa-playground","ok":true,"items":5}')
  })
})
