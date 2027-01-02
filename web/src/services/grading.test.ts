import { describe, expect, it } from "vitest";

import { emptyAttempt } from "@/domain/diagnose/attempt";

import { caseIds, getCase, testsForStudent } from "./cases";
import { gradeSubmittedAttempt } from "./grading";

function submitted(caseId: string, first: string) {
  return JSON.stringify({
    ...emptyAttempt(caseId),
    submission: { differentials: [first, "pancreatitis", "gastroenteritis"], supportingFindings: "", planNote: "", submittedAt: "2026-12-02T00:00:00.000Z" },
  });
}

describe("gradeSubmittedAttempt", () => {
  it("grades a submitted attempt for a real case", async () => {
    const r = await gradeSubmittedAttempt("vomiting-and-thirst", submitted("vomiting-and-thirst", "DKA"));
    expect(r.ok && r.result.differentials.slots[0].verdict).toBe("correct");
  });

  it("refuses an unknown case and an unsubmitted attempt", async () => {
    expect(await gradeSubmittedAttempt("no-such-case", "{}")).toEqual({ ok: false, reason: "unknown-case" });
    expect(await gradeSubmittedAttempt("sepsis", JSON.stringify(emptyAttempt("sepsis")))).toEqual({ ok: false, reason: "not-submitted" });
  });

  it("refuses oversized input instead of parsing it", async () => {
    expect(await gradeSubmittedAttempt("sepsis", "x".repeat(300_000))).toEqual({ ok: false, reason: "not-submitted" });
  });
});

it("doesn't mistake a built-in JavaScript name for a case", async () => {
  for (const id of ["constructor", "__proto__", "toString"]) {
    expect(await gradeSubmittedAttempt(id, "{}")).toEqual({ ok: false, reason: "unknown-case" });
  }
});

describe("test results wait until the student submits", () => {
  it("lists the tests without their results in every case", () => {
    for (const id of caseIds()) for (const t of testsForStudent(getCase(id)!)) expect(Object.keys(t).sort()).toEqual(["detail", "id", "label"]);
  });

  it("returns the results of the ordered tests with the grade, and only those", async () => {
    const attempt = { ...JSON.parse(submitted("chest-pressure-at-work", "ACS")), testsOrdered: ["ecg", "made-up"] };
    const r = await gradeSubmittedAttempt("chest-pressure-at-work", JSON.stringify(attempt));
    expect(r.ok && r.result.testResults.map((t) => t.id)).toEqual(["ecg"]);
    expect(r.ok && r.result.testResults[0].result).toContain("ST depression");
  });
});
