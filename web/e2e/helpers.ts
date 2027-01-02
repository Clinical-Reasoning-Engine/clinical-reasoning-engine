import { expect, type Page } from "@playwright/test";

import type { DiagnoseCase } from "@/services/cases";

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

/** Press Order on one test in the Plan. */
export async function orderTest(page: Page, label: string) {
  const item = page.locator("#orders li").filter({ has: page.getByText(label, { exact: true }) });
  await item.getByRole("button", { name: "Order" }).click();
  await expect(item.getByText("✓ Ordered")).toBeVisible();
}

/**
 * Keeps the text of everything the site sends the browser: pages, page data,
 * server action replies and scripts. Call it before the first page loads.
 */
export function recordEverythingSent(page: Page): () => Promise<string> {
  const texts: Promise<string>[] = [];
  page.on("response", (r) => {
    const type = r.headers()["content-type"] ?? "";
    // A page that was left before it finished loading has no text to read.
    if (/html|json|javascript|text/.test(type)) texts.push(r.text().catch(() => ""));
  });
  return async () => (await Promise.all(texts)).join("\n");
}

/** What a student may only see after submitting: answers, explanations and test results. */
export function secretsOf(c: DiagnoseCase): string[] {
  const all = [
    ...c.answerKey.teachingPoints,
    ...c.answerKey.plan.map((p) => p.why),
    ...c.answerKey.supportingFindings.map((f) => f.label),
    ...c.tests.map((t) => t.result),
    ...c.history.map((h) => h.why ?? ""),
    ...(c.exam?.items ?? []).map((e) => e.why ?? ""),
  ];
  // Quotes and < > & are written differently inside page data, so compare the longest piece without them.
  // Very short ones ("Normal.") say nothing on their own and would match by accident.
  return all.map((text) => text.split(/["'<>&\\]/).sort((a, b) => b.length - a.length)[0].trim()).filter((text) => text.length >= 20);
}
