// User tests (end to end): a real browser plays the app the way a student
// would. Run with `npm run test:e2e`. In CI they run against a production
// build (`next build` then `next start`); locally against `next dev`.
//
// Firebase isn't configured here, so the app runs in guest mode, which is
// exactly what a fresh deployment does. Nothing is saved anywhere.

import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
const inCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: inCI,
  retries: inCI ? 1 : 0,
  workers: inCI ? 2 : undefined,
  reporter: inCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Lets a machine with its own Chromium (no download) run the tests: PW_CHROMIUM_PATH=/path/to/chrome
        launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
      },
    },
  ],
  webServer: {
    command: inCI ? `npm run start -- -p ${PORT}` : `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !inCI,
    timeout: 180_000,
  },
});
