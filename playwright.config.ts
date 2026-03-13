import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Testy Checker E2E tests.
 *
 * Targets: Chromium only (fast, consistent CI results).
 * Base URL: http://localhost:5173 (Vite dev server).
 * The webServer block auto-starts `npm run dev` before the test run
 * and tears it down afterward, so tests can run with a single command.
 */
export default defineConfig({
  // Directory that contains all E2E specs
  testDir: './e2e',

  // Glob pattern for test files
  testMatch: '**/*.spec.ts',

  // Run tests within a file in parallel where safe
  fullyParallel: false,

  // Fail the build on CI when a test.only() is accidentally committed
  forbidOnly: !!process.env.CI,

  // No retries locally; 1 retry on CI to absorb transient flakiness
  retries: process.env.CI ? 1 : 0,

  // Single worker keeps test order deterministic for sequential flows
  workers: 1,

  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'playwright-report/results.xml' }],
    ['list'],
  ],

  use: {
    // All relative page.goto() calls are prefixed with this
    baseURL: 'http://localhost:5173',

    // Capture a screenshot automatically when a test fails
    screenshot: 'only-on-failure',

    // Record a video automatically when a test fails
    video: 'retain-on-failure',

    // Retain a full trace on first retry so failures are diagnosable in CI
    trace: 'on-first-retry',

    // Give each action a generous timeout — the Vite server proxies to Express
    actionTimeout: 15_000,

    // Navigation timeout (SPA hydration + TanStack Query initial fetch)
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Automatically start the Vite dev server before the test suite.
  // The server must also have access to the backend at http://localhost:5001.
  // Run `npm run dev` in the server directory separately (or in CI before
  // calling `npm run test:e2e`).
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    // Re-use an already-running dev server when developing locally
    reuseExistingServer: !process.env.CI,
    // Give the dev server up to 60 s to start
    timeout: 60_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },

  // Where Playwright stores screenshots, videos, and traces
  outputDir: 'playwright-results',
});
