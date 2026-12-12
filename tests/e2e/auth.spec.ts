import { expect, test } from '@playwright/test'
import { ROUTES, openFresh } from './helpers'

test.describe('auth and session', () => {
  test('@smoke signs in with the demo admin account', async ({ page }) => {
    await openFresh(page, ROUTES.auth)

    await page.getByTestId('signin-email').fill('admin@example.com')
    await page.getByTestId('signin-password').fill('admin123')
    await page.getByTestId('signin-submit').click()

    await expect(page).toHaveURL(/modules\/auth\/account/)
    await expect(page.getByTestId('auth-welcome')).toHaveText('Welcome, Ada Admin')
    await expect(page.getByTestId('auth-role')).toHaveText('Administrator')
  })

  test('both fields are required and errors clear on a valid edit', async ({ page }) => {
    await openFresh(page, ROUTES.auth)

    await page.getByTestId('signin-submit').click()
    await expect(page.getByTestId('signin-error-email')).toHaveText('Enter your email address.')
    await expect(page.getByTestId('signin-error-password')).toHaveText('Enter your password.')

    await page.getByTestId('signin-email').fill('member@example.com')
    await expect(page.getByTestId('signin-error-email')).toHaveCount(0)
  })

  test('a wrong password gets the same generic message', async ({ page }) => {
    await openFresh(page, ROUTES.auth)

    await page.getByTestId('signin-email').fill('member@example.com')
    await page.getByTestId('signin-password').fill('not-the-password')
    await page.getByTestId('signin-submit').click()

    await expect(page.getByTestId('signin-error')).toHaveText('Email or password is incorrect.')
    await expect(page).not.toHaveURL(/account/)
  })

  test('three failed attempts lock the email', async ({ page }) => {
    await openFresh(page, ROUTES.auth)

    await page.getByTestId('signin-email').fill('member@example.com')
    await page.getByTestId('signin-password').fill('wrong-password')

    for (let attempt = 0; attempt < 3; attempt += 1) {
      await page.getByTestId('signin-submit').click()
    }

    await expect(page.getByTestId('auth-lockout')).toBeVisible()
    await expect(page.getByTestId('signin-error')).toHaveText(
      'Too many failed attempts. Reset the playground to unlock this email.',
    )

    await page.getByTestId('signin-submit').click()
    await expect(page.getByTestId('auth-lockout')).toBeVisible()
  })

  test('the account route is guarded while signed out', async ({ page }) => {
    await openFresh(page, ROUTES.account)

    await expect(page.getByTestId('auth-guard')).toContainText(
      'You must sign in to view your account.',
    )
    await expect(page.getByTestId('auth-account')).toHaveCount(0)
  })

  test('registration signs the new user in and survives a reload', async ({ page }) => {
    await openFresh(page, ROUTES.auth)
    await page.getByTestId('auth-mode-register').click()

    await page.getByTestId('register-name').fill('Nadia Okafor')
    await page.getByTestId('register-email').fill('nadia@example.com')
    await page.getByTestId('register-password').fill('correct-horse')
    await page.getByTestId('register-submit').click()

    await expect(page.getByTestId('auth-welcome')).toHaveText('Welcome, Nadia Okafor')

    await page.reload()
    await expect(page.getByTestId('auth-welcome')).toHaveText('Welcome, Nadia Okafor')
    await expect(page.getByTestId('auth-role')).toHaveText('Member')
  })

  test('registering an existing email is rejected case insensitively', async ({ page }) => {
    await openFresh(page, ROUTES.auth)
    await page.getByTestId('auth-mode-register').click()

    await page.getByTestId('register-name').fill('Someone Else')
    await page.getByTestId('register-email').fill('ADMIN@example.com')
    await page.getByTestId('register-password').fill('another-password')
    await page.getByTestId('register-submit').click()

    await expect(page.getByTestId('register-error-email')).toHaveText(
      'An account with that email already exists.',
    )
    await expect(page).not.toHaveURL(/account/)
  })

  test('signing out clears the session', async ({ page }) => {
    await openFresh(page, ROUTES.auth)
    await page.getByTestId('signin-email').fill('member@example.com')
    await page.getByTestId('signin-password').fill('member123')
    await page.getByTestId('signin-submit').click()
    await expect(page.getByTestId('auth-welcome')).toBeVisible()

    await page.getByTestId('auth-signout').click()
    await expect(page).toHaveURL(/modules\/auth$/)
    await expect(page.getByTestId('auth-signed-in')).toHaveCount(0)

    await page.goto(ROUTES.account)
    await expect(page.getByTestId('auth-guard')).toBeVisible()
  })
})
