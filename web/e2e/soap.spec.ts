// The Work-up page follows a SOAP note, and only the page itself scrolls.
import { expect, test } from "@playwright/test";

import { ask, signInAsGuest } from "./helpers";

const WORKUP = "/diagnose/chest-pressure-at-work/workup";

test("S, O, A and P come in that order, with the exam on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signInAsGuest(page, WORKUP);
  await expect(page.locator("main h2")).toHaveText(["Subjective", "Objective", "Assessment", "Plan"]);
  await expect(page.locator("#exam").getByRole("button", { name: /^Heart/ })).toBeInViewport();
});

for (const width of [1440, 900, 390]) {
  test(`only the page scrolls at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsGuest(page, WORKUP);
    for (const q of ["Do you smoke?", "Any allergies?", "Do you drink?", "Any fever?", "Any leg swelling?"]) await ask(page, q, q);
    await expect(page.getByText("No swelling in my legs.")).toBeVisible();
    const moving = await page.evaluate(() =>
      [...document.querySelectorAll("main *, header, header *")]
        .filter((el) => {
          const { position, overflowY } = getComputedStyle(el);
          const ownScroll = /auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 1;
          return position === "sticky" || position === "fixed" || ownScroll;
        })
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(moving).toEqual([]);
    // Older questions fold away, and come back when asked for.
    await expect(page.getByText("About a pack a day for 30 years.")).toHaveCount(0);
    await page.getByRole("button", { name: "Show 1 earlier question" }).click();
    await expect(page.getByText("About a pack a day for 30 years.")).toBeVisible();
  });
}

test("listening to his heart plays a heartbeat you can mute, and says it in words", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  const exam = page.locator("#exam");
  await exam.getByRole("button", { name: /^Heart/ }).press("Enter");
  await exam.getByRole("button", { name: "Examine Listen to the heart" }).press("Enter");
  await expect(exam.getByText("No murmur. No rub.").first()).toBeVisible();
  await expect(exam.getByText("In words: Lub-dub")).toBeVisible();
  await expect(exam.locator(".body-beat")).toHaveCount(1);
  await exam.getByRole("button", { name: "Mute" }).press("Enter");
  await expect(exam.getByRole("button", { name: "Play the heartbeat" })).toBeFocused();
  await expect(exam.locator(".body-beat")).toHaveCount(0);
});

test("a test can come off the plan again, and no result shows before submitting", async ({ page }) => {
  await signInAsGuest(page, WORKUP);
  await page.getByRole("button", { name: "Order 12-lead ECG" }).click();
  await expect(page.getByText("1 test ordered.")).toBeVisible();
  await expect(page.getByText("ST depression")).toHaveCount(0);
  await page.getByRole("button", { name: "✓ Ordered 12-lead ECG" }).click();
  await expect(page.getByText("No tests ordered yet.")).toBeVisible();
});
