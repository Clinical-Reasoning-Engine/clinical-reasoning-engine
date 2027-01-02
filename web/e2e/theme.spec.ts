// Light and dark mode: one choice for the whole site, remembered on this device.
import { expect, test } from "@playwright/test";

import { signInAsGuest } from "./helpers";

const CASE = "/diagnose/chest-pressure-at-work";

for (const device of ["light", "dark"] as const) {
  test(`a first visit follows a device set to ${device}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: device });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", device);
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", String(device === "dark"));
  });
}

test("the choice beats the device and holds on every page and after a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Dark mode" }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await signInAsGuest(page, CASE);

  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await background();
  for (const path of ["/", "/login", "/privacy", "/terms", "/case/sepsis", "/attempts", `${CASE}/workup`]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "true");
    expect(await background(), path).toBe(dark);
  }

  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await background()).not.toBe(dark);
});
