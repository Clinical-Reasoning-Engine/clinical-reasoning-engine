import { expect, it } from "vitest";

import { createAskLimit } from "./ask-limit";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

it("stops a student at the limit per minute, then lets them ask again", () => {
  const limit = createAskLimit({ perMinute: 2, perDay: 100 });
  expect([0, 1, 2].map((t) => limit.allow("a", t))).toEqual([true, true, false]);
  expect(limit.allow("a", MINUTE)).toBe(true);
});

it("stops a student at the limit per day", () => {
  const limit = createAskLimit({ perMinute: 100, perDay: 2 });
  expect([0, MINUTE, 2 * MINUTE].map((t) => limit.allow("a", t))).toEqual([true, true, false]);
  expect(limit.allow("a", DAY)).toBe(true);
});

it("counts each student separately", () => {
  const limit = createAskLimit({ perMinute: 1, perDay: 1 });
  expect(limit.allow("a", 0)).toBe(true);
  expect(limit.allow("b", 0)).toBe(true);
  expect(limit.allow("a", 1)).toBe(false);
});
