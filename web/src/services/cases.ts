// Service layer: the case use cases pages call. It decides what a student may
// see (never the answer key or the chart's deliberate gaps) and shapes data
// for the screens. Server-side only for anything that returns a full case.

import { allDiagnoseCases, getDiagnoseCase } from "@/data-access/cases";
import type { CaseOrigin, CaseStation, CaseSystem, DiagnoseCase, ExamItem, HistoryItem, PatientChart, PortraitId, TestItem } from "@/domain/diagnose/case-types";
import { withoutFeedback } from "@/domain/diagnose/history";
import { DIAGNOSE_CASE_IDS, FEATURED_CASE_ID } from "@/domain/diagnose/steps";

export type { DiagnoseCase };

/** Ids the router builds pages for. */
export function caseIds(): string[] {
  return [...DIAGNOSE_CASE_IDS];
}

/** The full case, answer key included. Server components and server actions only. */
export function getCase(id: string): DiagnoseCase | null {
  return getDiagnoseCase(id);
}

/** What the case list shows: enough to choose a case, nothing that gives the diagnosis away. */
export type CaseSummary = {
  id: string;
  title: string;
  blurb: string;
  place: string;
  system: CaseSystem;
  station: CaseStation;
  origin: CaseOrigin;
  patientLine: string;
};

/** "80-year-old woman" */
export function patientLine(c: DiagnoseCase): string {
  return `${c.patient.age}-year-old ${c.patient.sex === "F" ? "woman" : "man"}`;
}

export function listCaseSummaries(): CaseSummary[] {
  return allDiagnoseCases().map((c) => ({
    id: c.id,
    title: c.title,
    blurb: c.blurb,
    place: c.place,
    system: c.system,
    station: c.station,
    origin: c.origin,
    patientLine: patientLine(c),
  }));
}

/** The patient the home page opens with, and the one we show in demos. */
export function featuredPatient() {
  const c = getDiagnoseCase(FEATURED_CASE_ID)!;
  const portrait: PortraitId | null = c.persona?.portrait ?? null;
  return { caseId: c.id, name: c.patient.name, patientLine: patientLine(c), place: c.place, says: c.chiefComplaint.text, portrait };
}

/** The history the browser needs for the notes and the keyword patient, without the feedback. */
export function historyForStudent(c: DiagnoseCase): HistoryItem[] {
  return c.history.map(withoutFeedback);
}

export type VisibleExamItem = Omit<ExamItem, "key" | "why">;

/** The exam as the student sees it: what they can do and what they find, not which ones matter. */
export function examForStudent(c: DiagnoseCase): VisibleExamItem[] {
  return (c.exam?.items ?? []).map(({ id, region, label, finding, sound, source }) => ({ id, region, label, finding, sound, source }));
}

export type VisibleTest = Pick<TestItem, "id" | "label" | "detail">;

/** The tests a student can order, without the results: those only leave the server with the grade. */
export function testsForStudent(c: DiagnoseCase): VisibleTest[] {
  return c.tests.map(({ id, label, detail }) => ({ id, label, detail }));
}

/**
 * The chart as the student sees it. Copies only the fields that are safe to
 * show; `gaps` is part of the answer key, so it stays on the server.
 */
export function chartForStudent(chart: PatientChart): Omit<PatientChart, "gaps"> {
  const { source, lastUpdated, problems, medications, allergies, immunizations, visits, pastLabs } = chart;
  return { source, lastUpdated, problems, medications, allergies, immunizations, visits, pastLabs };
}
