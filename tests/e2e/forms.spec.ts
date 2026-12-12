import { expect, test } from '@playwright/test'
import { ROUTES, VALID_CONTACT, fillContactForm, openFresh } from './helpers'

test.beforeEach(async ({ page }) => {
  await openFresh(page, ROUTES.forms)
})

test.describe('forms lab', () => {
  test('@smoke a valid submission is echoed and stored', async ({ page }) => {
    await fillContactForm(page, VALID_CONTACT)
    await page.getByTestId('form-submit').click()

    const success = page.getByTestId('form-success')
    await expect(success).toBeVisible()
    await expect(page.getByTestId('success-name')).toHaveText(VALID_CONTACT.name)
    await expect(page.getByTestId('success-email')).toHaveText(VALID_CONTACT.email)
    await expect(page.getByTestId('success-subject')).toHaveText('General inquiry')
    await expect(page.getByTestId('success-message')).toHaveText(VALID_CONTACT.message)

    await expect(page.getByTestId('field-name')).toHaveValue('')
    await expect(page.getByTestId('field-email')).toHaveValue('')
    await expect(page.getByTestId('field-message')).toHaveValue('')
    await expect(page.getByTestId('field-terms')).not.toBeChecked()

    await expect(page.getByTestId('submission-item')).toHaveCount(1)
    await expect(page.getByTestId('submission-count')).toHaveText('1 of 5')
  })

  test('an empty submit reports every error at once', async ({ page }) => {
    await page.getByTestId('form-submit').click()

    await expect(page.getByTestId('error-name')).toHaveText('Enter your name.')
    await expect(page.getByTestId('error-email')).toHaveText('Enter an email address.')
    await expect(page.getByTestId('error-message')).toHaveText('Enter a message.')
    await expect(page.getByTestId('error-acceptTerms')).toHaveText(
      'Accept the terms to submit the form.',
    )
    await expect(page.locator('.field-error')).toHaveCount(4)

    await expect(page.getByTestId('field-name')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('field-email')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('field-message')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('field-terms')).toHaveAttribute('aria-invalid', 'true')

    // Focus moves to the first invalid control.
    await expect(page.getByTestId('field-name')).toBeFocused()
    await expect(page.getByTestId('form-success')).toHaveCount(0)
  })

  test('boundary rules produce their own messages', async ({ page }) => {
    await fillContactForm(page, { name: 'A' })
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('error-name')).toHaveText(
      'Name must be at least 2 characters.',
    )

    await fillContactForm(page, { email: 'not-an-email' })
    await expect(page.getByTestId('error-email')).toHaveText(
      'Enter a valid email address, such as name@example.com.',
    )

    await fillContactForm(page, { message: 'too short' })
    await expect(page.getByTestId('error-message')).toHaveText(
      'Message must be at least 10 characters.',
    )
  })

  test('whitespace only input does not pass validation', async ({ page }) => {
    await fillContactForm(page, { name: '   ', email: 'ada@example.com', message: '          ' })
    await page.getByTestId('form-submit').click()

    await expect(page.getByTestId('error-name')).toHaveText('Enter your name.')
    await expect(page.getByTestId('error-message')).toHaveText('Enter a message.')
  })

  test('errors clear on the next valid edit after a failed submit', async ({ page }) => {
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('error-name')).toBeVisible()

    await fillContactForm(page, { name: 'Ada' })

    await expect(page.getByTestId('error-name')).toHaveCount(0)
    await expect(page.getByTestId('error-email')).toBeVisible()
  })

  test('the character counter tracks the message', async ({ page }) => {
    const text = 'a'.repeat(42)
    await fillContactForm(page, { message: text })

    await expect(page.getByTestId('message-count')).toHaveText('42 / 400')
    await expect(page.getByTestId('message-count')).toHaveAttribute('data-over', 'false')
  })

  test('clear form resets fields and errors without touching stored data', async ({ page }) => {
    await fillContactForm(page, VALID_CONTACT)
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('submission-item')).toHaveCount(1)

    await fillContactForm(page, { name: 'Grace Hopper' })
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('error-email')).toBeVisible()

    await page.getByTestId('form-reset').click()

    await expect(page.getByTestId('field-name')).toHaveValue('')
    await expect(page.getByTestId('error-email')).toHaveCount(0)
    await expect(page.getByTestId('form-success')).toHaveCount(0)
    await expect(page.getByTestId('submission-item')).toHaveCount(1)
  })

  test('submissions survive a reload', async ({ page }) => {
    await fillContactForm(page, VALID_CONTACT)
    await page.getByTestId('form-submit').click()
    await expect(page.getByTestId('submission-item')).toHaveCount(1)

    await page.reload()

    await expect(page.getByTestId('submission-item')).toHaveCount(1)
    await expect(page.getByTestId('submission-item')).toContainText(VALID_CONTACT.name)
  })

  test('the list keeps the five newest submissions', async ({ page }) => {
    for (let index = 1; index <= 6; index += 1) {
      await fillContactForm(page, {
        name: `User ${index}`,
        email: `user${index}@example.com`,
        message: `Message number ${index} is long enough.`,
        acceptTerms: true,
      })
      await page.getByTestId('form-submit').click()
      await expect(page.getByTestId('form-success')).toBeVisible()
    }

    await expect(page.getByTestId('submission-item')).toHaveCount(5)
    await expect(page.getByTestId('submission-count')).toHaveText('5 of 5')
    await expect(page.getByTestId('submission-item').first()).toContainText('User 6')
    await expect(page.getByTestId('submission-list')).not.toContainText('User 1')
  })
})
