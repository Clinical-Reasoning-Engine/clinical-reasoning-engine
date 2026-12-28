import { describe, expect, it } from "vitest";

import { allDiagnoseCases } from "@/data-access/cases";
import { chestPressureAtWorkCase } from "@/data-access/cases/synthetic/chest-pressure-at-work";

import { matchingPrompt, matchingSchema, NOT_COVERED_REPLY, replyFromMatch } from "./ai-patient";
import { OFF_TOPIC_REPLIES } from "./history";

const items = chestPressureAtWorkCase.history;

describe("matchingPrompt", () => {
  it.each(allDiagnoseCases().map((c) => [c.id, c] as const))("tells the LLM nothing from the answer key: %s", (_id, c) => {
    const prompt = matchingPrompt(c.history);
    for (const i of c.history.filter((h) => h.category !== "intro")) expect(prompt).toContain(`${i.id} | ${i.label} | ${i.answer}`);
    for (const i of c.history) if (i.why) expect(prompt).not.toContain(i.why);
    for (const point of c.answerKey.teachingPoints) expect(prompt).not.toContain(point);
    for (const gap of c.chart.gaps) expect(prompt).not.toContain(gap.why);
    for (const test of c.tests) expect(prompt).not.toContain(test.result);
  });
});

describe("greetings", () => {
  it.each(allDiagnoseCases().map((c) => [c.id, c] as const))("are offered without their text, which can mention the complaint: %s", (_id, c) => {
    const prompt = matchingPrompt(c.history);
    const greetings = c.history.filter((h) => h.category === "intro");
    expect(greetings.length).toBeGreaterThan(0);
    for (const g of greetings) {
      expect(prompt).toContain(`${g.id} | ${g.label} | (only for hello`);
      expect(prompt).not.toContain(g.answer);
    }
  });
});

describe("matchingSchema", () => {
  it.each(allDiagnoseCases().map((c) => [c.id, c] as const))("allows only the case's items and two other answers: %s", (_id, c) => {
    const allowed = matchingSchema(c.history).schema.properties.id.enum;
    expect(allowed).toEqual([...c.history.map((i) => i.id), "not_covered", "off_topic"]);
    // A case item with one of the special names would be unreachable.
    expect(new Set(allowed).size).toBe(allowed.length);
  });
});

describe("replyFromMatch", () => {
  it("replies with the case's own answer, word for word", () => {
    const pmh = items.find((i) => i.id === "pmh")!;
    expect(replyFromMatch(items, { id: "pmh" }, 0)).toEqual({ matched: true, item: pmh, speaker: pmh.speaker, text: pmh.answer });
  });

  it("alternates off-topic replies, and says so when the case doesn't cover something", () => {
    expect(replyFromMatch(items, { id: "off_topic" }, 0)?.text).toBe(OFF_TOPIC_REPLIES[0]);
    expect(replyFromMatch(items, { id: "off_topic" }, 1)?.text).toBe(OFF_TOPIC_REPLIES[1]);
    expect(replyFromMatch(items, { id: "not_covered" }, 0)).toEqual({ matched: false, speaker: "Patient", text: NOT_COVERED_REPLY });
  });

  it.each([null, undefined, "pmh", 3, {}, { id: "no-such-item" }, { id: 7 }])("refuses an unusable answer: %j", (answer) => {
    expect(replyFromMatch(items, answer, 0)).toBeNull();
  });
});
