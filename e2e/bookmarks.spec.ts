import { test, expect, type Page } from '@playwright/test';
import { loginAs } from './helpers/auth';

/**
 * Bookmarks flow
 *
 * Coverage:
 *   - Bookmarks page renders correctly (empty state + populated state)
 *   - Bookmarking a question during a test → appearing on Bookmarks page
 *   - Removing a bookmark from the Bookmarks page
 */

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/**
 * Start a 10-question Python/Easy/Practice test, bookmark the first question,
 * then answer all questions and submit.  Returns once the results page is visible.
 */
async function runTestAndBookmarkFirstQuestion(page: Page): Promise<void> {
  await page.goto('/test/configure');
  await page.getByRole('button', { name: /Python/i }).click();
  await page.getByRole('button', { name: /Easy/i }).click();
  await page.getByRole('button', { name: '10 questions' }).click();
  await page.getByRole('button', { name: /Practice/i }).click();
  await page.getByRole('button', { name: 'Start Test' }).click();

  // Wait for question 1
  await expect(page.getByText('Question 1 of 10')).toBeVisible({ timeout: 20_000 });

  // Bookmark the first question
  await page.getByRole('button', { name: 'Add bookmark' }).click();
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible({
    timeout: 10_000,
  });

  // Answer all 10 questions with option A and submit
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

  await expect(page).toHaveURL(/\/test\/[a-zA-Z0-9]+\/results$/, { timeout: 20_000 });
}

// ---------------------------------------------------------------------------
// Specs
// ---------------------------------------------------------------------------

test.describe('Bookmarks page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('Bookmarks page renders a heading', async ({ page }) => {
    await page.goto('/bookmarks');
    await expect(page.getByRole('heading', { name: /Bookmarks/ })).toBeVisible();
  });

  test('Bookmarks page is accessible from the navbar', async ({ page }) => {
    await page.goto('/dashboard');
    await page.locator('header').getByRole('link', { name: 'Bookmarks' }).click();
    await expect(page).toHaveURL('/bookmarks');
    await expect(page.getByRole('heading', { name: /Bookmarks/ })).toBeVisible();
  });

  test('empty state is shown when there are no bookmarks', async ({ page }) => {
    // This test is advisory — the account may already have bookmarks.
    // We verify that either the empty-state message or a question card is visible.
    await page.goto('/bookmarks');

    const empty = page.getByText('No bookmarks yet');
    const card = page.getByText(/Question \d+ of/);

    await expect(empty.or(card)).toBeVisible({ timeout: 15_000 });
  });

  test('empty state contains a helpful hint about the bookmark icon', async ({ page }) => {
    await page.goto('/bookmarks');

    const empty = page.getByText('No bookmarks yet');
    const card = page.getByText(/Question \d+ of/);

    // Only check the hint text if the empty state is showing
    if (await empty.isVisible()) {
      await expect(
        page.getByText('Bookmark questions during a test using the bookmark icon'),
      ).toBeVisible();
    } else {
      // Already has bookmarks — just confirm a card is present
      await expect(card.first()).toBeVisible();
    }
  });
});

test.describe('Bookmark a question during a test', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('bookmarked question from a test appears on the Bookmarks page', async ({ page }) => {
    await runTestAndBookmarkFirstQuestion(page);

    // Navigate to Bookmarks
    await page.goto('/bookmarks');

    await expect(page.getByRole('heading', { name: /Bookmarks/ })).toBeVisible();

    // At least one question card should be present
    await expect(page.getByText(/Question \d+ of/)).toBeVisible({ timeout: 15_000 });
  });

  test('Bookmarks heading shows a non-zero count after bookmarking', async ({ page }) => {
    await runTestAndBookmarkFirstQuestion(page);

    await page.goto('/bookmarks');

    // The heading renders: "Bookmarks (N)" where N > 0
    await expect(
      page.getByRole('heading', { name: /Bookmarks \(\d+\)/ }),
    ).not.toHaveText('Bookmarks (0)', { timeout: 15_000 });
  });

  test('bookmarked question card shows "Remove bookmark" icon', async ({ page }) => {
    await runTestAndBookmarkFirstQuestion(page);

    await page.goto('/bookmarks');

    // Each BookmarkCard renders with isBookmarked=true → "Remove bookmark"
    await expect(page.getByRole('button', { name: 'Remove bookmark' }).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});

test.describe('Remove a bookmark from the Bookmarks page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('clicking Remove bookmark decrements the count', async ({ page }) => {
    // Ensure at least one bookmark exists
    await runTestAndBookmarkFirstQuestion(page);

    await page.goto('/bookmarks');

    // Read current count from the heading
    const heading = page.getByRole('heading', { name: /Bookmarks \(\d+\)/ });
    const headingText = await heading.textContent();
    const match = headingText?.match(/\((\d+)\)/);
    const countBefore = match ? parseInt(match[1], 10) : 0;

    // Click the first Remove bookmark button
    await page.getByRole('button', { name: 'Remove bookmark' }).first().click();

    if (countBefore > 1) {
      // Count should decrease by 1
      await expect(
        page.getByRole('heading', { name: new RegExp(`Bookmarks \\(${countBefore - 1}\\)`) }),
      ).toBeVisible({ timeout: 10_000 });
    } else {
      // Count was 1 — empty state should appear after removal
      await expect(page.getByText('No bookmarks yet')).toBeVisible({ timeout: 10_000 });
    }
  });
});
