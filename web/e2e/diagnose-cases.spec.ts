// Plays every Diagnose-mode case start to finish, the way a student would:
// read the patient, take a history, order the key tests, submit the right
// diagnosis, and check the Results page. New cases are picked up automatically.

import { expect, test } from "@playwright/test";

import { askPatient, OFF_TOPIC_REPLIES } from "@/domain/diagnose/history";
import { caseIds, getCase } from "@/services/cases";

import { ask, orderTest, recordEverythingSent, secretsOf, signInAsGuest } from "./helpers";

/** A question built from the item's own keywords that the keyword patient maps back to that item. */
function questionFor(c: NonNullable<ReturnType<typeof getCase>>, itemId: string): string {
  const item = c.history.find((h) => h.id === itemId)!;
  for (const term of item.terms) {
    const q = `${term.replace(/\*$/, "")}?`;
    const reply = askPatient(c.history, q);
    if (reply.matched && reply.item.id === itemId) return q;
  }
  throw new Error(`No keyword of ${c.id}/${itemId} reaches that item on its own`);
}

for (const id of caseIds()) {
  const c = getCase(id)!;

  test(`case "${c.title}" can be played to a correct result`, async ({ page }) => {
    const everythingSent = recordEverythingSent(page);
    // Patient page
    await signInAsGuest(page, `/diagnose/${id}`);
    await expect(page.getByText(c.patient.name).first()).toBeVisible();
    await expect(page.getByText(c.origin === "synthetic" ? "Synthetic case" : "Based on a real record", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Vitals", { exact: true })).toBeVisible();

    // The chart opens next to the patient's name and closes again.
    await page.getByRole("button", { name: "Open chart" }).click();
    await expect(page.getByRole("heading", { name: "Patient chart" })).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    // Work-up
    await page.getByRole("link", { name: "Start the work-up" }).click();
    await page.waitForURL(`**/diagnose/${id}/workup`);

    // Take a short history: three key topics, plus one off-topic question.
    for (const item of c.history.filter((h) => h.key).slice(0, 3)) {
      await ask(page, questionFor(c, item.id), item.answer);
    }
    await ask(page, "What's your favorite movie?", OFF_TOPIC_REPLIES[0]);

    // Order every test in the key's plan.
    for (const p of c.answerKey.plan) await orderTest(page, c.tests.find((t) => t.id === p.testId)!.label);

    // Assessment
    const label = (diagnosisId: string) => c.diagnoses.find((d) => d.id === diagnosisId)!.label;
    const inputs = page.locator("input[list=diagnosis-options]");
    await inputs.nth(0).fill(label(c.answerKey.diagnosisId));
    await inputs.nth(1).fill(label(c.answerKey.alternativeIds[0]));
    await inputs.nth(2).fill(label(c.answerKey.alternativeIds[1]));
    await page.getByPlaceholder("From the history, vitals and exam").fill(
      c.answerKey.supportingFindings.map((f) => f.label).join(", "),
    );
    // Nothing the site has sent so far gives the answer away: not the key, not the explanations, not the results.
    const sent = await everythingSent();
    expect(sent).toContain(c.tests[0].label); // the recording works
    expect(secretsOf(c).filter((secret) => sent.includes(secret))).toEqual([]);
    await page.getByRole("button", { name: "Submit and see results" }).click();

    // Results
    await page.waitForURL(`**/diagnose/${id}/results`);
    await expect(page.getByRole("heading", { name: "Your #1 diagnosis was right." })).toBeVisible();
    await expect(page.getByText("Differentials").locator("..").getByText("40/40")).toBeVisible();
    await expect(page.getByText("Work-up plan").first().locator("..").getByText("30/30")).toBeVisible();
    // The migraine case needs no tests, so it has no results to show.
    for (const p of c.answerKey.plan) await expect(page.getByText(c.tests.find((t) => t.id === p.testId)!.result).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Key teaching points" })).toBeVisible();
    await expect(page.getByText(c.answerKey.teachingPoints[0])).toBeVisible();
    await expect(page.getByText(/Guest mode: this attempt isn't saved/)).toBeVisible();
  });
}
