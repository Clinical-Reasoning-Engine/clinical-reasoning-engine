// The one-patient demo: Daniel Ortiz from the home page to the results, with
// the physical exam and his persona.
import { expect, test } from "@playwright/test";

import { featuredPatient, getCase } from "@/services/cases";

import { ask, signInAsGuest } from "./helpers";

const { caseId, name } = featuredPatient();
const daniel = getCase(caseId)!;
const WORKUP = `/diagnose/${caseId}/workup`;

test("the home page opens with Daniel, one click from his case", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: `Meet ${name}` })).toBeVisible();
  await page.getByRole("link", { name: "See Daniel now" }).click();
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.waitForURL(`**/diagnose/${caseId}`);
  await expect(page.getByRole("img", { name: /Drawing of Daniel Ortiz/ })).toBeVisible();
});

test("he reacts to kindness and to being asked twice, and Results says how it went", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  await expect(page.getByText("Daniel is pale, sweaty and worried.")).toBeVisible();
  // What only Feedback may say isn't in the page yet.
  const html = await page.content();
  for (const e of daniel.exam!.items) if (e.why) expect(html).not.toContain(e.why);
  for (const h of daniel.history) if (h.why) expect(html).not.toContain(h.why);

  await ask(page, "Do you smoke?", "About a pack a day for 30 years.");
  await ask(page, "Do you smoke?", "Like I said: About a pack a day for 30 years.");
  await ask(page, "I'm sorry, that must be scary.", "Thanks, doc.");
  await expect(page.getByText("Daniel is still in pain, but a little calmer.")).toBeVisible();

  // Examine: pick a region, then a maneuver. The finding shows up and the button keeps the focus.
  const exam = page.locator("#exam");
  await exam.getByRole("button", { name: /^Lungs/ }).click();
  await exam.getByRole("button", { name: "Examine Listen to the lungs" }).press("Enter");
  await expect(exam.getByText("No crackles or wheeze.").first()).toBeVisible();
  await expect(exam.getByRole("button", { name: "✓ Done Listen to the lungs" })).toBeFocused();

  for (const [i, d] of ["NSTEMI", "Pericarditis", "Aortic dissection"].entries()) {
    await page.locator("input[list=diagnosis-options]").nth(i).fill(d);
  }
  await page.getByRole("button", { name: "Submit and see results" }).click();
  await page.waitForURL("**/results");
  await expect(page.getByRole("heading", { name: "Physical exam" })).toBeVisible();
  await expect(page.getByText("Listen to the lungs", { exact: true })).toBeVisible();
  await expect(page.getByText("Take the blood pressure in both arms (not done)")).toBeVisible();
  await expect(page.getByText("Said something kind", { exact: true })).toBeVisible();
  await expect(page.getByText("Recent travel (not asked)")).toBeVisible();
});

test("a half-typed diagnosis survives a refresh, and Start over clears it", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  const first = page.locator("input[list=diagnosis-options]").first();
  const findings = page.getByLabel("Findings that support #1");
  await first.fill("NSTEMI");
  await findings.fill("pressure, sweating");
  await page.reload();
  await expect(first).toHaveValue("NSTEMI");
  await expect(findings).toHaveValue("pressure, sweating");

  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("link", { name: "Start the work-up" }).click();
  await expect(first).toHaveValue("");
});
