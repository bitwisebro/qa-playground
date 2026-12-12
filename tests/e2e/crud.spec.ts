import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('crud app', () => {
  test('@smoke starts from the four seeded notes and their counts', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await expect(page.getByTestId('note-item')).toHaveCount(4)
    await expect(page.getByTestId('filter-all')).toHaveText('All (4)')
    await expect(page.getByTestId('filter-active')).toHaveText('Active (2)')
    await expect(page.getByTestId('filter-done')).toHaveText('Done (2)')
    await expect(page.getByTestId('note-title-1')).toHaveText('Draft release checklist')
  })

  test('creates a note first and rejects an empty title', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await page.getByTestId('note-form-submit').click()
    await expect(page.getByTestId('note-error-title')).toHaveText('Enter a title.')

    await page.getByTestId('note-form-title').fill('Check the password reset email')
    await page.getByTestId('note-form-submit').click()

    await expect(page.getByTestId('note-item')).toHaveCount(5)
    await expect(page.getByTestId('note-item').first()).toContainText(
      'Check the password reset email',
    )
    await expect(page.getByTestId('filter-all')).toHaveText('All (5)')
  })

  test('toggling done changes two filter counts', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await page.getByTestId('note-toggle-1').check()
    await expect(page.getByTestId('filter-active')).toHaveText('Active (1)')
    await expect(page.getByTestId('filter-done')).toHaveText('Done (3)')

    await page.getByTestId('filter-done').click()
    await expect(page.getByTestId('note-item')).toHaveCount(3)
    await expect(page.getByTestId('note-title-1')).toBeVisible()
  })

  test('edits a title inline and persists it across a reload', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await page.getByTestId('note-edit-1').click()
    await page.getByTestId('note-edit-input-1').fill('Draft the release checklist')
    await page.getByTestId('note-edit-save-1').click()

    await expect(page.getByTestId('note-title-1')).toHaveText('Draft the release checklist')

    await page.reload()
    await expect(page.getByTestId('note-title-1')).toHaveText('Draft the release checklist')
  })

  test('deleting can be undone in place', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await page.getByTestId('note-delete-2').click()
    await expect(page.getByTestId('note-title-2')).toHaveCount(0)
    await expect(page.getByTestId('note-undo-banner')).toBeVisible()

    await page.getByTestId('note-undo').click()
    await expect(page.getByTestId('note-title-2')).toHaveText('Verify login redirect')
    await expect(page.getByTestId('note-item').nth(1)).toContainText('Verify login redirect')
  })

  test('the undo offer is dropped by the next action', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    await page.getByTestId('note-delete-1').click()
    await expect(page.getByTestId('note-undo-banner')).toBeVisible()

    await page.getByTestId('note-form-title').fill('A brand new note')
    await page.getByTestId('note-form-submit').click()
    await expect(page.getByTestId('note-undo-banner')).toHaveCount(0)
  })

  test('each filter has its own empty state', async ({ page }) => {
    await openFresh(page, ROUTES.crud)

    for (const id of [1, 2, 3, 4]) {
      await page.getByTestId(`note-delete-${id}`).click()
    }

    await expect(page.getByTestId('notes-empty')).toHaveText(
      'No notes yet. Add the first one above.',
    )

    await page.getByTestId('filter-active').click()
    await expect(page.getByTestId('notes-empty')).toHaveText('No active notes. Every note is done.')

    await page.getByTestId('filter-done').click()
    await expect(page.getByTestId('notes-empty')).toHaveText('Nothing completed yet.')
  })
})
