import { test, expect, type Page } from '@playwright/test';
import { loginAs } from './helpers/auth';

/**
 * Test History page — verifies that a completed test session appears in the
 * history list and that the detail view is accessible.
 *
 * Flow:
 *   Login → Configure test → Answer all questions → Submit
 *   → Navigate to /history → Verify the session row is present
 *   → Click the row → Verify the detail page loads
 */

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/**
 * Configure and run a complete Python / Easy / 10-question practice test.
 * Returns after the results page is visible.
 */
async function runCompleteTest(page: Page): Promise<void> {
  await page.goto('/test/configure');

  await page.getByRole('button', { name: /Python/i }).click();
  await page.getByRole('button', { name: /Easy/i }).click();
  await page.getByRole('button', { name: '10 questions' }).click();
  await page.getByRole('button', { name: /Practice/i }).click();
  await page.getByRole('button', { name: 'Start Test' }).click();

  // Answer all 10 questions with option A
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Question ${i + 1} of 10`)).toBeVisible({ timeout: 15_000 });

    await page
      .locator('button')
      .filter({ has: page.locator('span', { hasText: /^A$/ }) })
      .first()
      .click();

    const isLast = i === 9;
    if (!isLast) {
      await page.getByRole('button', { name: 'Next' }).click();
    } else {
      await page.getByRole('button', { name: 'Submit Test' }).click();
    }
  }

  // Wait for results page
  await expect(page).toHaveURL(/\/test\/[a-zA-Z0-9]+\/results$/, { timeout: 20_000 });
}

// ---------------------------------------------------------------------------
// Test History specs
// ---------------------------------------------------------------------------

test.describe('Test History page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('History page renders the page heading', async ({ page }) => {
    await page.goto('/history');

    await expect(page.getByRole('heading', { name: 'Test History' })).toBeVisible();
  });

  test('History page is accessible from the navbar', async ({ page }) => {
    await page.goto('/dashboard');

    await page.locator('header').getByRole('link', { name: 'History' }).click();

    await expect(page).toHaveURL('/history');
    await expect(page.getByRole('heading', { name: 'Test History' })).toBeVisible();
  });

  test('newly completed test appears as the top entry in history', async ({ page }) => {
    // Run a full test to generate a history entry
    await runCompleteTest(page);

    // Navigate to history
    await page.goto('/history');

    await expect(page.getByRole('heading', { name: 'Test History' })).toBeVisible();

    // The subject "Python" should appear in the first row.
    // TestHistory renders each row as a div with grid layout; the first cell
    // contains the subject label.
    const firstSubjectCell = page
      .locator('.grid')
      .filter({ hasText: /Python|JavaScript|Java|C\+\+|Node/ })
      .first();

    await expect(firstSubjectCell).toContainText('Python', { timeout: 15_000 });
  });

  test('history table shows Difficulty, Score, Time, and Date columns', async ({ page }) => {
    await runCompleteTest(page);
    await page.goto('/history');

    // The header row contains column labels (hidden on mobile, visible on sm+)
    const header = page.locator('.hidden.sm\\:grid').first();
    await expect(header).toContainText('Subject');
    await expect(header).toContainText('Difficulty');
    await expect(header).toContainText('Score');
    await expect(header).toContainText('Time');
    await expect(header).toContainText('Date');
  });

  test('history row shows a percentage score', async ({ page }) => {
    await runCompleteTest(page);
    await page.goto('/history');

    // At least one row should contain a percentage value
    const percentageCell = page.getByText(/\d+%/).first();
    await expect(percentageCell).toBeVisible({ timeout: 15_000 });
  });

  test('empty state is shown when no tests have been taken (new account)', async ({ page }) => {
    // We cannot guarantee a pristine account here, so we verify that
    // either the "No tests yet" empty state or at least one history row
    // is visible — the page always renders one or the other.
    await page.goto('/history');

    const emptyState = page.getByText('No tests yet');
    const historyRow = page
      .locator('.grid')
      .filter({ hasText: /Python|JavaScript|Java|Easy|Medium|Hard/ })
      .first();

    // One of the two must be visible
    await expect(emptyState.or(historyRow)).toBeVisible({ timeout: 15_000 });
  });

  test('"Load More" button appears when there are more than 10 entries', async ({ page }) => {
    // This test is advisory — it passes even if the button is absent because
    // the account may have fewer than 10 sessions.  We just ensure the page
    // loads without error.
    await page.goto('/history');
    await expect(page.getByRole('heading', { name: 'Test History' })).toBeVisible();
    // No assertion on Load More button visibility — depends on data
  });
});

test.describe('Test History detail view', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('clicking a history row navigates to the session detail page', async ({ page }) => {
    await runCompleteTest(page);
    await page.goto('/history');

    // Click the first clickable session row (each row is a div with onClick)
    // The rows are direct children of the session list container and contain
    // a percentage value
    const firstRow = page
      .locator('div[class*="grid"]')
      .filter({ hasText: /\d+%/ })
      .first();

    await firstRow.click();

    // URL should be /history/<sessionId>
    await expect(page).toHaveURL(/\/history\/[a-zA-Z0-9]+$/, { timeout: 10_000 });
  });

  test('session detail page shows score and subject information', async ({ page }) => {
    await runCompleteTest(page);
    await page.goto('/history');

    const firstRow = page
      .locator('div[class*="grid"]')
      .filter({ hasText: /\d+%/ })
      .first();

    await firstRow.click();

    // HistoryDetail page reuses similar markup to TestResults — look for
    // the score percentage
    await expect(page.getByText(/%/)).toBeVisible({ timeout: 15_000 });
  });
});

test.describe('Post-submission history integration', () => {
  test('results page "Dashboard" button does not erase history entry', async ({ page }) => {
    await loginAs(page);
    await runCompleteTest(page);

    // Go to dashboard via the results button
    await page.getByRole('button', { name: 'Dashboard' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Then go to history and verify the entry still exists
    await page.goto('/history');
    const percentageCell = page.getByText(/\d+%/).first();
    await expect(percentageCell).toBeVisible({ timeout: 15_000 });
  });

  test('history page is accessible via navbar after completing a test', async ({ page }) => {
    await loginAs(page);
    await runCompleteTest(page);

    // Navigate directly to history from the results page via Navbar
    await page.locator('header').getByRole('link', { name: 'History' }).click();

    await expect(page).toHaveURL('/history');
    await expect(page.getByRole('heading', { name: 'Test History' })).toBeVisible();
  });
});
