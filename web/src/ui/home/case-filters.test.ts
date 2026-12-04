import { describe, expect, it } from "vitest";

import type { CaseSummary } from "@/services/cases";

import {
  NO_FILTERS,
  PREVIEW_COUNT,
  filterCases,
  filterGroups,
  hasFilters,
  shortPlace,
  toggleFilter,
  visibleCases,
} from "./case-filters";

function makeCase(id: string, over: Partial<CaseSummary> = {}): CaseSummary {
  return {
    id,
    title: `Case ${id}`,
    blurb: "",
    place: "Emergency department",
    system: "Cardiovascular",
    station: "Chest pain",
    origin: "synthetic",
    patientLine: "40-year-old man",
    ...over,
  };
}

const cases: CaseSummary[] = [
  makeCase("a"),
  makeCase("b", { station: "Headache", system: "Neurology", place: "Primary care clinic" }),
  makeCase("c", { station: "Headache", system: "Neurology" }),
  makeCase("d", { station: "Cough & fever", system: "Respiratory", origin: "real-record" }),
];

describe("filterCases", () => {
  it("shows every case when nothing is ticked", () => {
    expect(filterCases(cases, NO_FILTERS)).toEqual(cases);
  });

  it("keeps cases matching any ticked option inside one group", () => {
    const f = toggleFilter(toggleFilter(NO_FILTERS, "station", "Chest pain"), "station", "Cough & fever");
    expect(filterCases(cases, f).map((c) => c.id)).toEqual(["a", "d"]);
  });

  it("needs a case to pass every group", () => {
    const f = toggleFilter(toggleFilter(NO_FILTERS, "station", "Headache"), "place", "Primary care clinic");
    expect(filterCases(cases, f).map((c) => c.id)).toEqual(["b"]);
  });

  it("returns nothing when the groups can't both match", () => {
    const f = toggleFilter(toggleFilter(NO_FILTERS, "station", "Chest pain"), "origin", "real-record");
    expect(filterCases(cases, f)).toEqual([]);
  });
});

describe("toggleFilter", () => {
  it("ticks, then unticks, without changing the original", () => {
    const on = toggleFilter(NO_FILTERS, "system", "Neurology");
    expect(on.system).toEqual(["Neurology"]);
    expect(NO_FILTERS.system).toEqual([]);
    expect(toggleFilter(on, "system", "Neurology").system).toEqual([]);
  });

  it("is what hasFilters reads", () => {
    expect(hasFilters(NO_FILTERS)).toBe(false);
    expect(hasFilters(toggleFilter(NO_FILTERS, "origin", "synthetic"))).toBe(true);
  });
});

describe("visibleCases", () => {
  const many = Array.from({ length: PREVIEW_COUNT + 3 }, (_, i) => makeCase(String(i)));

  it("shows only the first PREVIEW_COUNT until asked for more", () => {
    expect(visibleCases(many, false)).toHaveLength(PREVIEW_COUNT);
    expect(visibleCases(many, true)).toHaveLength(many.length);
  });

  it("shows everything when there are fewer than PREVIEW_COUNT", () => {
    expect(visibleCases(cases, false)).toEqual(cases);
  });
});

describe("shortPlace", () => {
  it("shortens known settings and leaves new ones as they are", () => {
    expect(shortPlace("Emergency department")).toBe("Emergency dept");
    expect(shortPlace("Primary care clinic")).toBe("Clinic");
    expect(shortPlace("ICU")).toBe("ICU");
  });
});

describe("filterGroups", () => {
  const groups = filterGroups(cases);
  const group = (key: string) => groups.find((g) => g.key === key)!;

  it("lists only options that have cases, with counts", () => {
    expect(group("station").options).toEqual([
      { value: "Chest pain", label: "Chest pain", count: 1 },
      { value: "Cough & fever", label: "Cough & fever", count: 1 },
      { value: "Headache", label: "Headache", count: 2 },
    ]);
  });

  it("labels sources for students", () => {
    expect(group("origin").options.map((o) => o.label)).toEqual(["Real hospital record", "Synthetic (team-written)"]);
  });

  it("lists each setting once", () => {
    expect(group("place").options.map((o) => o.value)).toEqual(["Emergency department", "Primary care clinic"]);
  });
});
