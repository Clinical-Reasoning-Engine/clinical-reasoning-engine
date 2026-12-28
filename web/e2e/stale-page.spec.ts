// The site gets updated while a student has a case open. The old page's server
// actions no longer exist, so the server refuses them; the student should be
// told to refresh and keep their work.

import { expect, test, type Page } from "@playwright/test";

import { ask, orderTest, signInAsGuest } from "./helpers";

const WORKUP = "/diagnose/chest-pressure-at-work/workup";

/** Answers server actions the way Next.js does after a new deploy. Returns a way to undo it. */
async function pretendSiteWasUpdated(page: Page) {
  await page.route("**/diagnose/**", (route) =>
    route.request().headers()["next-action"]
      ? route.fulfill({ status: 404, headers: { "x-nextjs-action-not-found": "1" }, contentType: "text/plain", body: "Server action not found." })
      : route.fallback(),
  );
  return () => page.unroute("**/diagnose/**");
}

test("an old tab asks for a refresh and keeps the student's work", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  await ask(page, "Do you smoke?", "About a pack a day for 30 years.");
  await orderTest(page, "12-lead ECG");

  const updateFinished = await pretendSiteWasUpdated(page);
  const box = page.locator("#history-question");
  await box.fill("Any allergies?");
  await box.press("Enter");
  await expect(page.getByText("The site was just updated")).toBeVisible();
  await expect(box).toHaveValue("Any allergies?");
  // The keyword patient must not answer in the background.
  await expect(page.getByText("No allergies.")).toHaveCount(0);

  await updateFinished();
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByText("The site was just updated")).toHaveCount(0);
  await expect(page.getByText("About a pack a day for 30 years.")).toBeVisible();
  await expect(page.getByText("✓ Ordered")).toBeVisible();
  await ask(page, "Any allergies?", "No allergies.");
});

test("results that can't be graded offer a refresh instead of waiting forever", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  await orderTest(page, "12-lead ECG");
  await page.getByRole("button", { name: /Diagnosis & plan/ }).click();
  const inputs = page.locator("input[list=diagnosis-options]");
  for (const [i, d] of ["NSTEMI", "Pericarditis", "Aortic dissection"].entries()) await inputs.nth(i).fill(d);

  const updateFinished = await pretendSiteWasUpdated(page);
  await page.getByRole("button", { name: "Submit and see results" }).click();
  const refresh = page.getByRole("button", { name: "Refresh to try again" });
  await expect(refresh).toBeVisible();

  await updateFinished();
  await refresh.click();
  await expect(page.getByRole("heading", { name: "Key teaching points" })).toBeVisible();
});
