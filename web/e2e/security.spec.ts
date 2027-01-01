// Tries common attacks the way a stranger would. See docs/security.md.
import { expect, test } from "@playwright/test";

import { signInAsGuest } from "./helpers";

const CASE = "/diagnose/chest-pressure-at-work";
const SCRIPT = `<img src=x onerror="window.hacked=true"><script>window.hacked=true</script>`;

test("a script typed into the app is shown as text and never runs", async ({ page }) => {
  await signInAsGuest(page, `${CASE}/workup`);
  await page.locator("#history-question").fill(SCRIPT);
  await page.locator("#history-question").press("Enter");
  await expect(page.getByText(SCRIPT)).toBeVisible();
  for (const label of ["#1 Most likely (your diagnosis)", "#2", "#3"]) await page.getByLabel(label, { exact: true }).fill(SCRIPT);
  await page.getByRole("button", { name: "Submit and see results" }).click();
  await expect(page.getByText("Key teaching points")).toBeVisible();
  await expect(page.getByText(SCRIPT).first()).toBeVisible();
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});

for (const path of ["/admin", "/.env", "/.git/config", "/api", "/diagnose/constructor", "/diagnose/1"]) {
  test(`${path} is a 404`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}

test("pages can't be framed and send the other security headers", async ({ request }) => {
  const headers = (await request.get("/login")).headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("a sign-in link can't send people to another site", async ({ page }) => {
  await page.goto("/login?next=https://evil.example");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.waitForURL("**/#cases");
  expect(new URL(page.url()).hostname).toBe("localhost");
});
