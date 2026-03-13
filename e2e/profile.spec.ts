import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

/**
 * Profile page — update display name and verify persistence
 *
 * Coverage:
 *   - Profile page renders all editable fields
 *   - Saving a new display name shows a success toast
 *   - Updated name persists in the Navbar after saving
 *   - Navigating away and back still shows the updated name
 *   - Read-only account info (email, role, XP) is displayed
 */

test.describe('Profile page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('profile page is reachable via /profile route', async ({ page }) => {
    await page.goto('/profile');
    await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  });

  test('profile page is accessible from the Navbar profile button', async ({ page }) => {
    // The Navbar renders a ghost button with the user's first name ("e2e")
    // preceded by a User icon.  We click by the button text content.
    await page.locator('header').getByRole('button', { name: /e2e/i }).click();
    await expect(page).toHaveURL('/profile');
  });

  test('renders Full Name, College, Target Role, and Avatar URL fields', async ({ page }) => {
    await page.goto('/profile');

    await expect(page.getByLabel('Full Name')).toBeVisible();
    await expect(page.getByLabel('College / University')).toBeVisible();
    await expect(page.getByLabel('Target Role')).toBeVisible();
    await expect(page.getByLabel('Avatar URL')).toBeVisible();
  });

  test('Full Name field is pre-populated with the current user name', async ({ page }) => {
    await page.goto('/profile');

    const nameInput = page.getByLabel('Full Name');
    const currentValue = await nameInput.inputValue();
    // Should not be empty — the e2e account has a name set
    expect(currentValue.length).toBeGreaterThan(0);
  });

  test('read-only info section shows email, role, and XP', async ({ page }) => {
    await page.goto('/profile');

    // The info section renders: "Email: <value>", "Role: <value>", "XP: <value>"
    await expect(page.getByText(/Email:/)).toBeVisible();
    await expect(page.getByText('e2e@test.com')).toBeVisible();
    await expect(page.getByText(/Role:/)).toBeVisible();
    await expect(page.getByText(/XP:/)).toBeVisible();
  });

  test('updating Full Name and saving shows a success toast', async ({ page }) => {
    await page.goto('/profile');

    const nameInput = page.getByLabel('Full Name');
    const originalName = await nameInput.inputValue();

    // Change the name to something unique
    const newName = `E2E Updated ${Date.now()}`;
    await nameInput.fill(newName);

    await page.getByRole('button', { name: 'Save Changes' }).click();

    // react-hot-toast renders toasts in a <div> at the top of the DOM.
    // We match on the success message text.
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });

    // Restore original name so subsequent test runs are not affected
    await nameInput.fill(originalName);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });
  });

  test('updated display name appears in the Navbar after saving', async ({ page }) => {
    await page.goto('/profile');

    const nameInput = page.getByLabel('Full Name');
    const originalName = await nameInput.inputValue();

    const newFirstName = 'TestBot';
    await nameInput.fill(newFirstName);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });

    // The Navbar renders user.name.split(' ')[0] — so just the first word
    await expect(page.locator('header').getByRole('button', { name: /TestBot/i })).toBeVisible({
      timeout: 10_000,
    });

    // Restore
    await nameInput.fill(originalName);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });
  });

  test('updated name persists after navigating away and returning to profile', async ({
    page,
  }) => {
    await page.goto('/profile');

    const nameInput = page.getByLabel('Full Name');
    const originalName = await nameInput.inputValue();

    const persistedName = `Persist ${Date.now()}`;
    await nameInput.fill(persistedName);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });

    // Navigate away to dashboard
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Return to profile
    await page.goto('/profile');

    // The input should still hold the new name (Zustand store is in memory;
    // the server also persisted it so a page refresh would re-fetch it)
    await expect(page.getByLabel('Full Name')).toHaveValue(persistedName);

    // Restore
    await page.getByLabel('Full Name').fill(originalName);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Profile updated!')).toBeVisible({ timeout: 10_000 });
  });

  test('"Save Changes" button is visible and enabled on load', async ({ page }) => {
    await page.goto('/profile');

    const saveBtn = page.getByRole('button', { name: 'Save Changes' });
    await expect(saveBtn).toBeVisible();
    await expect(saveBtn).toBeEnabled();
  });
});
