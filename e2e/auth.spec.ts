import { test, expect } from '@playwright/test';
import { loginAs, logOut, E2E_EMAIL, E2E_PASSWORD } from './helpers/auth';

/**
 * Auth flow — Register · Login · Dashboard · Logout
 *
 * Tests are kept independent: each navigates from a clean browser context.
 * The register test uses a timestamp-suffixed email so it never collides
 * with the persistent e2e@test.com account.
 */

test.describe('Authentication flows', () => {
  // -------------------------------------------------------------------------
  // Registration
  // -------------------------------------------------------------------------
  test.describe('Registration', () => {
    test('new user can complete two-step registration and reach dashboard', async ({ page }) => {
      // Use a unique email per run so repeated executions do not fail on
      // "email already taken" errors
      const unique = `e2e+${Date.now()}@test.com`;

      await page.goto('/register');

      // --- Step 1: credentials ---
      await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

      await page.getByLabel('Full Name').fill('E2E User');
      await page.getByLabel('Email').fill(unique);
      await page.getByLabel('Password').fill('Test@1234');

      await page.getByRole('button', { name: 'Continue' }).click();

      // --- Step 2: optional profile info ---
      // The step-2 form appears with optional fields
      await expect(
        page.getByText('Optional — helps personalize your experience'),
      ).toBeVisible();

      // Skip optional fields and submit directly
      await page.getByRole('button', { name: 'Create Account' }).click();

      // After successful registration the app redirects to /dashboard
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({
        timeout: 20_000,
      });
      await expect(page).toHaveURL('/dashboard');
    });

    test('step-1 validation blocks empty submission', async ({ page }) => {
      await page.goto('/register');

      // Submit with all fields empty
      await page.getByRole('button', { name: 'Continue' }).click();

      // Validation errors must be visible before any navigation
      await expect(page.getByText('Name is required')).toBeVisible();
      await expect(page.getByText('Email is required')).toBeVisible();
      await expect(page.getByText('Minimum 8 characters')).toBeVisible();

      // We must still be on /register
      await expect(page).toHaveURL('/register');
    });

    test('step-1 validation blocks short password', async ({ page }) => {
      await page.goto('/register');

      await page.getByLabel('Full Name').fill('Test User');
      await page.getByLabel('Email').fill('test@example.com');
      await page.getByLabel('Password').fill('short');

      await page.getByRole('button', { name: 'Continue' }).click();

      await expect(page.getByText('Minimum 8 characters')).toBeVisible();
    });

    test('"Back" button on step 2 returns to step 1', async ({ page }) => {
      await page.goto('/register');

      await page.getByLabel('Full Name').fill('E2E User');
      await page.getByLabel('Email').fill('back@test.com');
      await page.getByLabel('Password').fill('Test@1234');
      await page.getByRole('button', { name: 'Continue' }).click();

      // Confirm we reached step 2
      await expect(page.getByText('Optional — helps personalize your experience')).toBeVisible();

      await page.getByRole('button', { name: 'Back' }).click();

      // Step 1 fields should be visible again
      await expect(page.getByLabel('Full Name')).toBeVisible();
    });

    test('authenticated user visiting /register is redirected to dashboard', async ({ page }) => {
      await loginAs(page);
      await page.goto('/register');
      await expect(page).toHaveURL('/dashboard');
    });
  });

  // -------------------------------------------------------------------------
  // Login
  // -------------------------------------------------------------------------
  test.describe('Login', () => {
    test('valid credentials log user in and redirect to dashboard', async ({ page }) => {
      await loginAs(page, E2E_EMAIL, E2E_PASSWORD);

      await expect(page).toHaveURL('/dashboard');
      // Navbar should show the user's first name
      await expect(page.locator('header')).toContainText('e2e');
    });

    test('login form shows validation errors when fields are empty', async ({ page }) => {
      await page.goto('/login');

      await page.getByRole('button', { name: 'Sign In' }).click();

      await expect(page.getByText('Email is required')).toBeVisible();
      await expect(page.getByText('Password is required')).toBeVisible();
      await expect(page).toHaveURL('/login');
    });

    test('wrong password shows an error toast or stays on login page', async ({ page }) => {
      await page.goto('/login');

      await page.getByLabel('Email').fill(E2E_EMAIL);
      await page.getByLabel('Password').fill('WrongPassword99!');
      await page.getByRole('button', { name: 'Sign In' }).click();

      // Either a toast error appears or the user stays on /login
      // (both are valid — depends on whether the API returns 401 or 422)
      await expect(page).toHaveURL('/login', { timeout: 10_000 });
    });

    test('authenticated user visiting /login is redirected to dashboard', async ({ page }) => {
      await loginAs(page);
      await page.goto('/login');
      await expect(page).toHaveURL('/dashboard');
    });

    test('"Sign up" link navigates to register page', async ({ page }) => {
      await page.goto('/login');
      await page.getByRole('link', { name: 'Sign up' }).click();
      await expect(page).toHaveURL('/register');
    });
  });

  // -------------------------------------------------------------------------
  // Dashboard (post-login)
  // -------------------------------------------------------------------------
  test.describe('Dashboard after login', () => {
    test('displays the Dashboard heading and Take a Test button', async ({ page }) => {
      await loginAs(page);

      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Take a Test' })).toBeVisible();
    });

    test('navbar renders all primary nav links', async ({ page }) => {
      await loginAs(page);

      const nav = page.locator('header nav');
      await expect(nav.getByRole('link', { name: 'History' })).toBeVisible();
      await expect(nav.getByRole('link', { name: 'Bookmarks' })).toBeVisible();
      await expect(nav.getByRole('link', { name: 'Analytics' })).toBeVisible();
    });
  });

  // -------------------------------------------------------------------------
  // Logout
  // -------------------------------------------------------------------------
  test.describe('Logout', () => {
    test('logout button signs out the user and redirects away from protected routes', async ({
      page,
    }) => {
      await loginAs(page);

      await logOut(page);

      // User is now unauthenticated — visiting /dashboard should redirect
      await page.goto('/dashboard');
      await expect(page).toHaveURL('/login', { timeout: 10_000 });
    });

    test('after logout the login page is accessible', async ({ page }) => {
      await loginAs(page);
      await logOut(page);

      await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
    });
  });
});
