import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const BASE = 'http://127.0.0.1:4173/qa-playground/'
const OUT = process.env.SHOT_DIR ?? 'shots'

const viewports = [
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
]

const pages = [
  ['hub', ''],
  ['challenges', 'challenges'],
  ['forms', 'modules/forms'],
  ['auth', 'modules/auth'],
  ['account', 'modules/auth/account'],
  ['tables', 'modules/tables'],
  ['locators', 'modules/locators'],
  ['async', 'modules/async'],
  ['elements', 'modules/elements'],
  ['frames', 'modules/frames'],
  ['crud', 'modules/crud'],
  ['drag-drop', 'modules/drag-drop'],
  ['files', 'modules/files'],
  ['api', 'modules/api'],
  ['a11y', 'modules/a11y'],
  ['responsive', 'modules/responsive'],
  ['network', 'modules/network'],
  ['bug-zone', 'modules/bug-zone'],
  ['about', 'about'],
]

await mkdir(OUT, { recursive: true })
const browser = await chromium.launch()

for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()

  for (const [name, route] of pages) {
    await page.goto(BASE + route)
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.screenshot({ path: `${OUT}/${name}-${viewport.name}.png`, fullPage: true })
  }

  await page.goto(BASE)
  await page.getByTestId('theme-toggle').click()
  await page.screenshot({ path: `${OUT}/hub-${viewport.name}-dark.png`, fullPage: true })

  await page.goto(`${BASE}modules/forms`)
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByTestId('form-submit').click()
  await page.screenshot({ path: `${OUT}/forms-${viewport.name}-errors.png`, fullPage: true })

  await page.getByTestId('field-name').fill('Ada Lovelace')
  await page.getByTestId('field-email').fill('ada@example.com')
  await page.getByTestId('field-gender-female').check()
  await page.getByTestId('field-subject').selectOption('bug')
  await page
    .getByTestId('field-message')
    .fill('The counter froze when I pasted emoji into the message field.')
  await page.getByTestId('field-terms').check()
  await page.getByTestId('form-submit').click()
  await page.screenshot({ path: `${OUT}/forms-${viewport.name}-success.png`, fullPage: true })

  await context.close()
}

await browser.close()
console.log(`Screenshots written to ${OUT}`)
