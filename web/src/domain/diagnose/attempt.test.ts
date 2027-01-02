import { describe, expect, it } from "vitest";

import { askedItemIds, canSubmit, earlierQuestions, emptyAttempt, examine, hasStarted, offTopicCount, orderTest, parseAttempt, removeTest, setPracticeMode } from "./attempt";

describe("attempt helpers", () => {
  const a = {
    ...emptyAttempt("sepsis"),
    asked: [
      { question: "When did it start?", replies: [{ text: "…", speaker: "Daughter", itemId: "onset" }] },
      { question: "Favourite movie?", replies: [{ text: "…", speaker: "Patient", itemId: null }] },
      {
        question: "How long has she been sick, and does she smoke?",
        replies: [
          { text: "…", speaker: "Daughter", itemId: "onset" },
          { text: "…", speaker: "Daughter", itemId: "smoking" },
        ],
      },
    ],
  };

  it("lists covered history items once each and counts off-topic questions", () => {
    expect(askedItemIds(a)).toEqual(["onset", "smoking"]);
    expect(offTopicCount(a)).toBe(1);
  });

  it("gives the last two questions and what they matched, oldest first", () => {
    expect(earlierQuestions(a)).toEqual([
      { question: "Favourite movie?", itemIds: [] },
      { question: "How long has she been sick, and does she smoke?", itemIds: ["onset", "smoking"] },
    ]);
  });

  it("orders a test only once", () => {
    const once = orderTest(a, "cbc");
    expect(orderTest(once, "cbc").testsOrdered).toEqual(["cbc"]);
  });

  it("needs all three differentials to submit", () => {
    expect(canSubmit(["Sepsis", "UTI", ""])).toBe(false);
    expect(canSubmit(["Sepsis", "UTI", "Flu"])).toBe(true);
  });
});

describe("parseAttempt", () => {
  it("starts fresh for missing, broken, or other-case data", () => {
    expect(parseAttempt(null, "sepsis")).toEqual(emptyAttempt("sepsis"));
    expect(parseAttempt("{not json", "sepsis")).toEqual(emptyAttempt("sepsis"));
    expect(parseAttempt(JSON.stringify(emptyAttempt("pneumonia")), "sepsis")).toEqual(emptyAttempt("sepsis"));
  });

  it("restores a saved attempt", () => {
    const saved = { ...emptyAttempt("sepsis"), testsOrdered: ["cbc"] };
    expect(parseAttempt(JSON.stringify(saved), "sepsis").testsOrdered).toEqual(["cbc"]);
  });
});

describe("saved questions", () => {
  const parse = (asked: unknown[]) => parseAttempt(JSON.stringify({ ...emptyAttempt("sepsis"), asked }), "sepsis").asked;
  const reply = { text: "Two days ago.", speaker: "Daughter", itemId: "onset" };

  it("keeps every reply, and drops broken ones", () => {
    const smoking = { text: "She quit.", speaker: "Daughter", itemId: "smoking" };
    expect(parse([{ question: "q", replies: [reply, null, { text: 5 }, smoking] }])).toEqual([{ question: "q", replies: [reply, smoking] }]);
    expect(parse([{ question: "q", replies: [] }, { replies: [reply] }, null])).toEqual([]);
  });

  it("reads attempts saved when a question had a single reply", () => {
    expect(parse([{ question: "q", reply: "Two days ago.", speaker: "Daughter", itemId: "onset" }])).toEqual([{ question: "q", replies: [reply] }]);
  });
});

describe("the physical exam and the typed diagnosis", () => {
  it("does a maneuver only once", () => {
    const once = examine(emptyAttempt("sepsis"), "lungs");
    expect(examine(once, "lungs").examined).toEqual(["lungs"]);
  });

  it("survive a refresh", () => {
    const draft = { differentials: ["Sepsis", "", ""] as [string, string, string], supportingFindings: "fever", planNote: "" };
    const saved = { ...examine(emptyAttempt("sepsis"), "lungs"), draft };
    expect(parseAttempt(JSON.stringify(saved), "sepsis")).toEqual(saved);
  });

  it("start empty for attempts saved before they existed, or broken ones", () => {
    const old = { caseId: "sepsis", asked: [], testsOrdered: ["cbc"], submission: null };
    expect(parseAttempt(JSON.stringify(old), "sepsis")).toEqual({ ...emptyAttempt("sepsis"), testsOrdered: ["cbc"] });
    const broken = { ...old, examined: [1, "lungs", "lungs"], draft: { differentials: ["a"] } };
    expect(parseAttempt(JSON.stringify(broken), "sepsis")).toMatchObject({ examined: ["lungs"], draft: emptyAttempt("sepsis").draft });
  });

  it("count as having started", () => {
    const empty = emptyAttempt("sepsis");
    expect(hasStarted(empty)).toBe(false);
    expect(hasStarted(examine(empty, "lungs"))).toBe(true);
    expect(hasStarted({ ...empty, draft: { ...empty.draft, planNote: "ICU" } })).toBe(true);
  });
});

describe("practice mode", () => {
  it("is off by default and remembers that it was used, even after turning it off", () => {
    const start = emptyAttempt("sepsis");
    expect(start.practiceMode).toBe(false);
    const off = setPracticeMode(setPracticeMode(start, true), false);
    expect(off.practiceMode).toBe(false);
    expect(off.usedPracticeMode).toBe(true);
  });

  it("restores old saved attempts without the flags as practice mode off", () => {
    const old = JSON.stringify({ caseId: "sepsis", asked: [], testsOrdered: [], submission: null });
    expect(parseAttempt(old, "sepsis").usedPracticeMode).toBe(false);
  });
});

it("takes a test off the plan and leaves the others", () => {
  const two = orderTest(orderTest(emptyAttempt("sepsis"), "cbc"), "cxr");
  expect(removeTest(two, "cbc").testsOrdered).toEqual(["cxr"]);
  expect(removeTest(two, "not-ordered").testsOrdered).toEqual(["cbc", "cxr"]);
});
