import { expect, type Page } from "@playwright/test";

/** Sign in as a guest (the only option when Firebase isn't configured) and land on `path`. */
export async function signInAsGuest(page: Page, path: string) {
  await page.goto(`/login?next=${encodeURIComponent(path)}`);
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.waitForURL(`**${path}`);
}

/** Type a question in the history chat and wait for the reply. */
export async function ask(page: Page, question: string, expectedReply: string) {
  const box = page.locator("#history-question");
  await box.fill(question);
  await box.press("Enter");
  await expect(page.getByText(expectedReply, { exact: false }).first()).toBeVisible();
}

/** Press Order on one test in the Order tests panel. */
export async function orderTest(page: Page, label: string) {
  const item = page.locator("#orders li").filter({ has: page.getByText(label, { exact: true }) });
  await item.getByRole("button", { name: "Order" }).click();
  await expect(item.getByText("✓ Ordered")).toBeVisible();
}
