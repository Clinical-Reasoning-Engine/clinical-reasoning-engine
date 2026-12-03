// Looks up a Diagnose-mode case by the id in the URL (/diagnose/<id>), and
// lists the cases for the landing page.

import { sepsisDiagnoseCase } from "../../demo-case/diagnose-sepsis";
import { painAfterABigMealCase } from "../../synthetic-cases/pain-after-a-big-meal";
import { rightLowerBellyPainCase } from "../../synthetic-cases/right-lower-belly-pain";
import { tiredAndAlwaysColdCase } from "../../synthetic-cases/tired-and-always-cold";
import { vomitingAndThirstCase } from "../../synthetic-cases/vomiting-and-thirst";
import { wateryDiarrheaCase } from "../../synthetic-cases/watery-diarrhea";

import type { CaseOrigin, CaseSystem, DiagnoseCase, PatientChart } from "./case-types";
import { DIAGNOSE_CASE_IDS, type DiagnoseCaseId } from "./steps";

const CASES: Record<DiagnoseCaseId, DiagnoseCase> = {
  sepsis: sepsisDiagnoseCase,
  "right-lower-belly-pain": rightLowerBellyPainCase,
  "vomiting-and-thirst": vomitingAndThirstCase,
  "pain-after-a-big-meal": painAfterABigMealCase,
  "watery-diarrhea": wateryDiarrheaCase,
  "tired-and-always-cold": tiredAndAlwaysColdCase,
};

/** The case for this id, or null if there is no such case. */
export function getDiagnoseCase(id: string): DiagnoseCase | null {
  return (CASES as Record<string, DiagnoseCase>)[id] ?? null;
}

/** What the case list shows: enough to choose a case, nothing that gives the diagnosis away. */
export type CaseSummary = {
  id: string;
  title: string;
  blurb: string;
  place: string;
  system: CaseSystem;
  origin: CaseOrigin;
  patientLine: string;
};

export function patientLine(c: DiagnoseCase): string {
  return `${c.patient.age}-year-old ${c.patient.sex === "F" ? "woman" : "man"}`;
}

export function listCaseSummaries(): CaseSummary[] {
  return DIAGNOSE_CASE_IDS.map((id) => {
    const c = CASES[id];
    return { id, title: c.title, blurb: c.blurb, place: c.place, system: c.system, origin: c.origin, patientLine: patientLine(c) };
  });
}

/**
 * The chart as the student sees it. Copies only the fields that are safe to
 * show; `gaps` is part of the answer key, so it stays on the server.
 */
export function chartForStudent(chart: PatientChart): Omit<PatientChart, "gaps"> {
  const { source, lastUpdated, problems, medications, allergies, immunizations, visits, pastLabs } = chart;
  return { source, lastUpdated, problems, medications, allergies, immunizations, visits, pastLabs };
}
