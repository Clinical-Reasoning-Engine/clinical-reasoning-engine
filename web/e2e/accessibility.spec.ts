// Accessibility checks (WCAG 2.1 A and AA) on every page, run by axe-core in a
// real browser. axe finds the problems a program can find: contrast, missing
// labels, wrong roles. It can't tell whether the app makes sense by keyboard or
// with a screen reader, so a person still has to try that.

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { ask, orderTest, signInAsGuest } from "./helpers";

// No fades: a color halfway through a change can fail the contrast check.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const CASE = "/diagnose/chest-pressure-at-work";

async function expectNoProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const problems = violations.map((v) => `${v.id}: ${v.help}\n${v.nodes.map((n) => `   ${n.target.join(" ")}  ${n.any[0]?.message ?? ""}`).join("\n")}`);
  expect(problems.join("\n")).toBe("");
}

// Each theme has its own colors, so each one gets the contrast check.
for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility, ${theme}`, () => {
    test.use({ colorScheme: theme });

    for (const path of ["/", "/login", "/privacy", "/terms"]) {
      test(`${path} has no problems axe can find`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoProblems(page);
      });
    }

    test("the landing page on a phone, with filters open and no matches, and Manage", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto("/");
      await page.getByRole("button", { name: "Filters" }).click();
      await expectNoProblems(page);
      await page.getByRole("button", { name: "Manage", exact: true }).click();
      await expectNoProblems(page);
    });

    test("a whole Diagnose case", async ({ page }) => {
      await signInAsGuest(page, CASE);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoProblems(page);

      await page.getByRole("button", { name: "Open chart" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectNoProblems(page);
      await page.keyboard.press("Escape");

      await page.goto(`${CASE}/workup`);
      await ask(page, "Do you smoke?", "pack");
      await orderTest(page, "12-lead ECG");
      await expectNoProblems(page);

      await page.getByLabel("#1 Most likely (your diagnosis)").fill("NSTEMI");
      await page.getByLabel("#2", { exact: true }).fill("Acute pericarditis");
      await page.getByLabel("#3", { exact: true }).fill("Aortic dissection");
      await page.getByRole("button", { name: "Submit and see results" }).click();
      await page.waitForURL("**/results");
      await expect(page.getByText("Key teaching points")).toBeVisible();
      await expectNoProblems(page);

      await page.goto("/attempts");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoProblems(page);
    });

    test("the Manage case, from first hour to debrief", async ({ page }) => {
      await page.goto("/case/sepsis");
      await page.getByRole("button", { name: /Norepinephrine/i }).click();
      await page.getByRole("button", { name: "Advance 1 hour" }).click();
      await expectNoProblems(page);
      await page.getByRole("button", { name: "Commit to diagnosis" }).click();
      await expectNoProblems(page);
      await page.getByRole("button", { name: /pneumonia/i }).first().click();
      await expect(page.getByText("Your decisions")).toBeVisible();
      await expectNoProblems(page);
    });
  });
}

test.describe("accessibility by keyboard and zoom", () => {
  test("the skip link is the first Tab stop and jumps to the page's content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("ordering a test by keyboard keeps your place", async ({ page }) => {
    await signInAsGuest(page, `${CASE}/workup`);
    await page.getByRole("button", { name: "Order 12-lead ECG" }).press("Enter");
    await expect(page.getByRole("button", { name: "✓ Ordered 12-lead ECG" })).toBeFocused();
  });

  // 320 px wide is the same as zooming a normal window to 400%.
  test("nothing needs sideways scrolling at 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await signInAsGuest(page, `${CASE}/workup`);
    for (const path of [`${CASE}/workup`, CASE, "/", "/login", "/privacy", "/terms", "/case/sepsis"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `${path} is ${extra} px too wide`).toBeLessThanOrEqual(0);
    }
  });
});
