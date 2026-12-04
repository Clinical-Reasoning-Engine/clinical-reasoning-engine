import { expect, test } from "@playwright/test";

import { listCaseSummaries } from "@/services/cases";

const cases = listCaseSummaries();

test.describe("landing page", () => {
  test("explains the app, shows 6 cases, then every case after See more", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "How a case works" })).toBeVisible();
    for (const c of cases.slice(0, 6)) await expect(page.getByRole("heading", { name: c.title })).toBeVisible();
    await expect(page.getByRole("heading", { name: cases[6].title })).toHaveCount(0);
    await page.getByRole("button", { name: `See ${cases.length - 6} more patients` }).click();
    for (const c of cases) await expect(page.getByRole("heading", { name: c.title })).toBeVisible();
    await page.getByRole("button", { name: "Show fewer" }).click();
    await expect(page.getByRole("heading", { name: cases[6].title })).toHaveCount(0);
  });

  test("filters cases by body system", async ({ page }) => {
    await page.goto("/");
    const system = cases.find((c) => c.origin === "synthetic")!.system;
    const box = page.getByRole("checkbox", { name: new RegExp(`^${system}`) });
    await box.check();
    for (const c of cases) {
      const card = page.getByRole("heading", { name: c.title });
      if (c.system === system) await expect(card).toBeVisible();
      else await expect(card).toHaveCount(0);
    }
    await box.uncheck();
    await expect(page.getByRole("heading", { name: cases[0].title })).toBeVisible();
  });

  test("filters cases by station and opens a random case from it", async ({ page }) => {
    await page.goto("/");
    const station = "Chest pain";
    await page.getByRole("checkbox", { name: new RegExp(`^${station}`) }).check();
    for (const c of cases) {
      const card = page.getByRole("heading", { name: c.title });
      if (c.station === station) await expect(card).toBeVisible();
      else await expect(card).toHaveCount(0);
    }
    await page.getByRole("button", { name: "Random patient from these" }).click();
    await page.waitForURL(/\/(login|diagnose\/)/);
    const ids = cases.filter((c) => c.station === station).map((c) => c.id);
    expect(ids.some((id) => decodeURIComponent(page.url()).includes(`/diagnose/${id}`))).toBe(true);
  });

  test("the Manage toggle swaps the cases for Manage mode", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Manage", exact: true }).click();
    await expect(page.getByRole("heading", { name: cases[0].title })).toHaveCount(0);
    await page.getByRole("link", { name: "Start Manage mode →" }).click();
    await page.waitForURL("**/case/sepsis");
  });

  test("a case link asks you to sign in, then opens the case", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("heading", { name: cases[1].title }).click();
    await page.waitForURL(/\/login/);
    await page.getByRole("button", { name: "Continue as guest" }).click();
    await page.waitForURL(`**/diagnose/${cases[1].id}`);
    await expect(page.getByRole("link", { name: "Start the work-up" })).toBeVisible();
  });
});

test("an unknown case is a 404, not a crash", async ({ page }) => {
  const response = await page.goto("/diagnose/no-such-case");
  expect(response?.status()).toBe(404);
});

test("Manage mode loads and advances an hour", async ({ page }) => {
  await page.goto("/case/sepsis");
  await expect(page.getByText(/ICU hour 0/i)).toBeVisible();
  await page.getByRole("button", { name: "Advance 1 hour" }).click();
  await expect(page.getByText(/ICU hour 1/i)).toBeVisible();
});
