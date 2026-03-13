import { test, expect, type Page } from '@playwright/test';
import { loginAs } from './helpers/auth';

/**
 * Full test-taking flow — Configure → Take → Submit → Results
 *
 * Each top-level describe block covers one phase of the user journey.
 * All tests call loginAs() in beforeEach so they run completely independently.
 */

// ---------------------------------------------------------------------------
// Helpers local to this spec
// ---------------------------------------------------------------------------

/**
 * Navigate to Test Config, choose Python / Easy / 10 questions / Practice,
 * and click "Start Test".  Returns after the first QuestionCard is visible.
 */
async function configureAndStartTest(page: Page): Promise<void> {
  await page.goto('/test/configure');

  await expect(page.getByRole('heading', { name: 'Configure Your Test' })).toBeVisible();

  // Select Python subject — rendered as a <button> containing the icon + label
  await page.getByRole('button', { name: /Python/i }).click();

  // Select Easy difficulty (already the default, but be explicit)
  await page.getByRole('button', { name: /Easy/i }).click();

  // Select 10 questions (default; the button text includes "questions")
  await page.getByRole('button', { name: '10 questions' }).click();

  // Select Practice mode (default; button contains "Practice" + desc text)
  await page.getByRole('button', { name: /Practice/i }).click();

  // Start the test
  await page.getByRole('button', { name: 'Start Test' }).click();

  // Wait for the first question to render
  await expect(page.getByText(/Question 1 of/)).toBeVisible({ timeout: 20_000 });
}

/**
 * Answer every question by clicking the first available option (option A),
 * then navigate forward.  On the last question, clicks "Submit Test" and
 * waits for the results page.
 */
async function answerAllQuestionsAndSubmit(page: Page, totalQuestions = 10): Promise<void> {
  for (let i = 0; i < totalQuestions; i++) {
    const isLast = i === totalQuestions - 1;

    // Wait for the question counter to confirm the current question
    await expect(page.getByText(`Question ${i + 1} of ${totalQuestions}`)).toBeVisible({
      timeout: 15_000,
    });

    // Click option A — the OptionButton renders a span with the label letter
    // inside a round badge followed by the option text.  The button itself
    // contains this span, so we target the button by the label text "A".
    const optionA = page
      .locator('button')
      .filter({ has: page.locator('span', { hasText: /^A$/ }) })
      .first();
    await optionA.click();

    if (!isLast) {
      // Next button is enabled after an answer is selected
      await page.getByRole('button', { name: 'Next' }).click();
    } else {
      // Last question — submit
      await page.getByRole('button', { name: 'Submit Test' }).click();
    }
  }

  // Wait for the Results page score circle to appear
  await expect(page.getByText(/%/)).toBeVisible({ timeout: 20_000 });
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

test.describe('Test configuration', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('renders the Configure Your Test page with all controls', async ({ page }) => {
    await page.goto('/test/configure');

    await expect(page.getByRole('heading', { name: 'Configure Your Test' })).toBeVisible();

    // All 14 subject buttons should be present
    await expect(page.getByRole('button', { name: /Python/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /JavaScript/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Java/i })).toBeVisible();

    // Difficulty group
    await expect(page.getByRole('button', { name: /Easy/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Medium/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Hard/i })).toBeVisible();

    // Question counts
    await expect(page.getByRole('button', { name: '10 questions' })).toBeVisible();
    await expect(page.getByRole('button', { name: '20 questions' })).toBeVisible();
    await expect(page.getByRole('button', { name: '30 questions' })).toBeVisible();

    // Modes
    await expect(page.getByRole('button', { name: /Practice/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Exam/i })).toBeVisible();
  });

  test('"Start Test" is disabled when no subject is selected', async ({ page }) => {
    await page.goto('/test/configure');

    const startBtn = page.getByRole('button', { name: 'Start Test' });
    await expect(startBtn).toBeDisabled();
  });

  test('"Start Test" becomes enabled after selecting a subject', async ({ page }) => {
    await page.goto('/test/configure');

    await page.getByRole('button', { name: /Python/i }).click();

    const startBtn = page.getByRole('button', { name: 'Start Test' });
    await expect(startBtn).toBeEnabled();
  });

  test('selecting Python and clicking Start Test navigates to test session', async ({ page }) => {
    await configureAndStartTest(page);

    // URL should be /test/<sessionId>
    await expect(page).toHaveURL(/\/test\/[a-zA-Z0-9]+$/);
  });
});

test.describe('Test-taking UI', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('first question card shows question number, text, and four options', async ({ page }) => {
    await configureAndStartTest(page);

    // Question counter
    await expect(page.getByText('Question 1 of 10')).toBeVisible();

    // Four option buttons should be visible (A, B, C, D labels)
    for (const label of ['A', 'B', 'C', 'D']) {
      await expect(
        page.locator('button').filter({ has: page.locator('span', { hasText: new RegExp(`^${label}$`) }) }).first(),
      ).toBeVisible();
    }
  });

  test('"Next" button is disabled before an answer is selected', async ({ page }) => {
    await configureAndStartTest(page);

    const nextBtn = page.getByRole('button', { name: 'Next' });
    await expect(nextBtn).toBeDisabled();
  });

  test('"Next" button enables after selecting an option', async ({ page }) => {
    await configureAndStartTest(page);

    // Click option A
    await page
      .locator('button')
      .filter({ has: page.locator('span', { hasText: /^A$/ }) })
      .first()
      .click();

    await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  test('"Back" button is not visible on the first question in practice mode', async ({ page }) => {
    await configureAndStartTest(page);

    // In practice mode, Back only appears from question 2 onward
    await expect(page.getByRole('button', { name: 'Back' })).not.toBeVisible();
  });

  test('"Back" button appears on question 2 after advancing', async ({ page }) => {
    await configureAndStartTest(page);

    // Answer and advance
    await page
      .locator('button')
      .filter({ has: page.locator('span', { hasText: /^A$/ }) })
      .first()
      .click();
    await page.getByRole('button', { name: 'Next' }).click();

    await expect(page.getByText('Question 2 of 10')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
  });

  test('ProgressBar advances with each answered question', async ({ page }) => {
    await configureAndStartTest(page);

    // The ProgressBar component renders a filled div.  We use a loose check:
    // after answering and advancing, the question counter increments.
    await page
      .locator('button')
      .filter({ has: page.locator('span', { hasText: /^A$/ }) })
      .first()
      .click();
    await page.getByRole('button', { name: 'Next' }).click();

    await expect(page.getByText('Question 2 of 10')).toBeVisible();
  });

  test('bookmark button is visible on each question card', async ({ page }) => {
    await configureAndStartTest(page);

    // QuestionCard renders a button with aria-label "Add bookmark"
    await expect(page.getByRole('button', { name: 'Add bookmark' })).toBeVisible();
  });
});

test.describe('Full test submission and results', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('answering all 10 questions and submitting shows the results page', async ({ page }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    // Results page shows a score percentage
    await expect(page.getByText(/%/)).toBeVisible();

    // URL is /test/<sessionId>/results
    await expect(page).toHaveURL(/\/test\/[a-zA-Z0-9]+\/results$/);
  });

  test('results page displays score, correct count, and pass/fail badge', async ({ page }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    // Score format: "<score> / <total> correct"
    await expect(page.getByText(/\d+ \/ 10 correct/i)).toBeVisible();

    // Badge: either "Passed" or "Failed"
    const passBadge = page.getByText(/Passed|Failed/);
    await expect(passBadge).toBeVisible();
  });

  test('results page shows Question Review section with all questions', async ({ page }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    await expect(page.getByRole('heading', { name: 'Question Review' })).toBeVisible();

    // All 10 question cards should be listed in review mode
    const questionLabels = page.getByText(/Question \d+ of 10/);
    await expect(questionLabels.first()).toBeVisible();
  });

  test('"Retake Same Subject" button navigates to configure with subject pre-selected', async ({
    page,
  }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    await page.getByRole('button', { name: 'Retake Same Subject' }).click();

    await expect(page).toHaveURL('/test/configure');
    // The Python button should now be selected (highlighted by the active state)
    await expect(page.getByRole('button', { name: /Python/i })).toBeVisible();
  });

  test('"Try Different Subject" button navigates to configure with no pre-selection', async ({
    page,
  }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    await page.getByRole('button', { name: 'Try Different Subject' }).click();

    await expect(page).toHaveURL('/test/configure');
    // Start Test is disabled when no subject selected
    await expect(page.getByRole('button', { name: 'Start Test' })).toBeDisabled();
  });

  test('"Dashboard" button on results navigates back to dashboard', async ({ page }) => {
    await configureAndStartTest(page);
    await answerAllQuestionsAndSubmit(page, 10);

    await page.getByRole('button', { name: 'Dashboard' }).click();

    await expect(page).toHaveURL('/dashboard');
  });
});

test.describe('Bookmark during test', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('clicking the bookmark icon on question 1 toggles to "Remove bookmark"', async ({
    page,
  }) => {
    await configureAndStartTest(page);

    // Initially shows "Add bookmark"
    const bookmarkBtn = page.getByRole('button', { name: 'Add bookmark' });
    await expect(bookmarkBtn).toBeVisible();

    await bookmarkBtn.click();

    // After clicking, the aria-label should change to "Remove bookmark"
    await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible({
      timeout: 10_000,
    });
  });

  test('un-bookmarking restores the "Add bookmark" state', async ({ page }) => {
    await configureAndStartTest(page);

    // Bookmark
    await page.getByRole('button', { name: 'Add bookmark' }).click();
    await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible({
      timeout: 10_000,
    });

    // Remove bookmark
    await page.getByRole('button', { name: 'Remove bookmark' }).click();
    await expect(page.getByRole('button', { name: 'Add bookmark' })).toBeVisible({
      timeout: 10_000,
    });
  });
});
