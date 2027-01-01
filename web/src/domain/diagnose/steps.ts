// The Diagnose-mode cases and the pages a student goes through for each one.
// Pure data and helpers, tested in steps.test.ts.

/**
 * Cases that have a Diagnose-mode flow, in the order the case list shows them.
 * New cases get added here and in cases.ts. Ids describe the complaint, never
 * the diagnosis, because they show up in the URL.
 */
export const DIAGNOSE_CASE_IDS = [
  "sepsis",
  "right-lower-belly-pain",
  "vomiting-and-thirst",
  "pain-after-a-big-meal",
  "watery-diarrhea",
  "tired-and-always-cold",
  "chest-pressure-at-work",
  "sharp-chest-pain",
  "wheezing-and-tight-chest",
  "breathless-with-more-sputum",
  "one-sided-headache",
  "headache-behind-the-eye",
  "burning-upper-belly-pain",
  "upper-belly-pain-and-vomiting",
] as const;
export type DiagnoseCaseId = (typeof DIAGNOSE_CASE_IDS)[number];

/** The one patient the home page opens with and we go deep on. Change it here. */
export const FEATURED_CASE_ID: DiagnoseCaseId = "chest-pressure-at-work";

export const DIAGNOSE_STEPS = [
  { id: "intro", label: "Patient", segment: "" },
  { id: "workup", label: "Work-up", segment: "/workup" },
  { id: "results", label: "Results", segment: "/results" },
] as const;
export type DiagnoseStepId = (typeof DIAGNOSE_STEPS)[number]["id"];

/** URL of one step, e.g. stepHref("sepsis", "workup") -> "/diagnose/sepsis/workup". */
export function stepHref(caseId: string, step: DiagnoseStepId): string {
  const found = DIAGNOSE_STEPS.find((s) => s.id === step)!;
  return `/diagnose/${caseId}${found.segment}`;
}

/** Index of the step a URL belongs to, or -1 if the URL isn't a step of this case. */
export function stepIndexForPath(pathname: string, caseId: string): number {
  const path = pathname.replace(/\/+$/, "");
  return DIAGNOSE_STEPS.findIndex((s) => path === `/diagnose/${caseId}${s.segment}`);
}
