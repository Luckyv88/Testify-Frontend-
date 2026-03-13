import { type Page, expect } from '@playwright/test';

/**
 * Default test credentials.
 * The account must exist in the database before running E2E tests.
 * Seed it with: `npm run seed:e2e` (server-side script) or create it
 * manually via the Register page once before the first run.
 */
export const E2E_EMAIL = 'e2e@test.com';
export const E2E_PASSWORD = 'Test@1234';

/**
 * loginAs — authenticates a Playwright page via the Login UI.
 *
 * Strategy:
 *   1. Navigate to /login (GuestLayout redirects away if already authed).
 *   2. Fill email and password using accessible roles / label text so the
 *      helper stays resilient to class-name refactors.
 *   3. Click "Sign In" and wait for the Dashboard heading to confirm
 *      successful authentication.
 *
 * Each test should call loginAs() in its beforeEach so sessions are fully
 * independent — no shared cookie/token state between specs.
 *
 * @param page       Playwright Page object
 * @param email      Account email (defaults to E2E_EMAIL)
 * @param password   Account password (defaults to E2E_PASSWORD)
 */
export async function loginAs(
  page: Page,
  email: string = E2E_EMAIL,
  password: string = E2E_PASSWORD,
): Promise<void> {
  await page.goto('/login');

  // The Input component renders a <label> + <input> pair.
  // getByLabel() matches the visible label text and focuses the input.
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);

  // The Login button uses the text "Sign In"
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for the Dashboard to confirm a successful login.
  // The heading "Dashboard" is the first protected-route landmark.
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({
    timeout: 20_000,
  });
}

/**
 * logOut — signs out the currently authenticated user via the Navbar.
 *
 * The Navbar renders a logout button using a lucide LogOut icon with no
 * visible text label on desktop. We target it by its position next to the
 * profile button. If the viewport is narrow the mobile menu is used instead.
 *
 * @param page Playwright Page object
 */
export async function logOut(page: Page): Promise<void> {
  // On desktop the logout button is a ghost button containing only a
  // LogOut icon (no text). It is the last button in the top-right cluster.
  // We click the button that directly follows the profile button.
  const logoutBtn = page.locator('header').getByRole('button').last();
  await logoutBtn.click();

  // After logout the user should land on / or /login
  await expect(page).toHaveURL(/\/(login)?$/, { timeout: 10_000 });
}
