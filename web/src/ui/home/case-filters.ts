// The case picker's filter rules, kept apart from the React component so they
// can be unit-tested without a browser.
//
// How the checkboxes work (the same way most shopping-site filters do):
//   - Inside one group, nothing ticked means "any". Ticking options narrows the
//     list to cases that match ANY ticked option in that group.
//   - Across groups, a case must pass EVERY group (station AND system AND
//     setting AND source).

import { CASE_STATIONS, CASE_SYSTEMS, type CaseOrigin } from "@/domain/diagnose/case-types";
import type { CaseSummary } from "@/services/cases";

/** How many cards show before "See more". */
export const PREVIEW_COUNT = 6;

/** The four filter groups, each keyed by the CaseSummary field it filters on. */
export type FilterKey = "station" | "system" | "place" | "origin";

/** Ticked options per group. An empty list means "any". */
export type Filters = Record<FilterKey, string[]>;

export const NO_FILTERS: Filters = { station: [], system: [], place: [], origin: [] };

export const ORIGIN_LABELS: Record<CaseOrigin, string> = {
  "real-record": "Real hospital record",
  synthetic: "Synthetic (team-written)",
};

const SHORT_PLACES: Record<string, string> = {
  "Emergency department": "Emergency dept",
  "Primary care clinic": "Clinic",
};

/** The short setting label at the top of an intake card: "Emergency dept", "Clinic". */
export function shortPlace(place: string): string {
  return SHORT_PLACES[place] ?? place;
}

/** Does one case pass every filter group? */
export function matchesFilters(c: CaseSummary, filters: Filters): boolean {
  return (Object.keys(filters) as FilterKey[]).every((key) => {
    const ticked = filters[key];
    return ticked.length === 0 || ticked.includes(c[key]);
  });
}

/** The cases that pass the filters, in their original order. */
export function filterCases(cases: CaseSummary[], filters: Filters): CaseSummary[] {
  return cases.filter((c) => matchesFilters(c, filters));
}

/** Tick or untick one option. Returns new filters; never changes the old ones. */
export function toggleFilter(filters: Filters, key: FilterKey, value: string): Filters {
  const ticked = filters[key];
  const next = ticked.includes(value) ? ticked.filter((v) => v !== value) : [...ticked, value];
  return { ...filters, [key]: next };
}

/** True when at least one box is ticked anywhere (so "Clear filters" is worth showing). */
export function hasFilters(filters: Filters): boolean {
  return Object.values(filters).some((ticked) => ticked.length > 0);
}

/** The first PREVIEW_COUNT cases, or all of them once the student asks to see more. */
export function visibleCases(cases: CaseSummary[], showAll: boolean): CaseSummary[] {
  return showAll ? cases : cases.slice(0, PREVIEW_COUNT);
}

export type FilterOption = { value: string; label: string; count: number };
export type FilterGroup = { key: FilterKey; title: string; options: FilterOption[] };

/**
 * The sidebar's groups. Only options that have at least one case are listed,
 * in a fixed order, with how many cases each has in the whole library.
 */
export function filterGroups(cases: CaseSummary[]): FilterGroup[] {
  const option = (key: FilterKey, value: string, label = value): FilterOption => ({
    value,
    label,
    count: cases.filter((c) => c[key] === value).length,
  });
  const withCases = (options: FilterOption[]) => options.filter((o) => o.count > 0);
  const places = [...new Set(cases.map((c) => c.place))];

  return [
    { key: "station", title: "Station", options: withCases(CASE_STATIONS.map((s) => option("station", s))) },
    { key: "system", title: "Body system", options: withCases(CASE_SYSTEMS.map((s) => option("system", s))) },
    { key: "place", title: "Setting", options: withCases(places.map((p) => option("place", p))) },
    {
      key: "origin",
      title: "Source",
      options: withCases((Object.keys(ORIGIN_LABELS) as CaseOrigin[]).map((o) => option("origin", o, ORIGIN_LABELS[o]))),
    },
  ];
}
