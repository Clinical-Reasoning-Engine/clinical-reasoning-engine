// Data layer: where the Diagnose-mode cases live. Looks a case up by the id in
// the URL (/diagnose/<id>). Pages don't import this directly; they go through
// services/cases.ts, which decides what is safe to show a student.

import { sepsisDiagnoseCase } from "@/data-access/cases/real-record/diagnose-sepsis";
import { breathlessWithMoreSputumCase } from "@/data-access/cases/synthetic/breathless-with-more-sputum";
import { burningUpperBellyPainCase } from "@/data-access/cases/synthetic/burning-upper-belly-pain";
import { chestPressureAtWorkCase } from "@/data-access/cases/synthetic/chest-pressure-at-work";
import { headacheBehindTheEyeCase } from "@/data-access/cases/synthetic/headache-behind-the-eye";
import { oneSidedHeadacheCase } from "@/data-access/cases/synthetic/one-sided-headache";
import { painAfterABigMealCase } from "@/data-access/cases/synthetic/pain-after-a-big-meal";
import { rightLowerBellyPainCase } from "@/data-access/cases/synthetic/right-lower-belly-pain";
import { sharpChestPainCase } from "@/data-access/cases/synthetic/sharp-chest-pain";
import { tiredAndAlwaysColdCase } from "@/data-access/cases/synthetic/tired-and-always-cold";
import { upperBellyPainAndVomitingCase } from "@/data-access/cases/synthetic/upper-belly-pain-and-vomiting";
import { vomitingAndThirstCase } from "@/data-access/cases/synthetic/vomiting-and-thirst";
import { wateryDiarrheaCase } from "@/data-access/cases/synthetic/watery-diarrhea";
import { wheezingAndTightChestCase } from "@/data-access/cases/synthetic/wheezing-and-tight-chest";

import type { DiagnoseCase } from "@/domain/diagnose/case-types";
import { DIAGNOSE_CASE_IDS, type DiagnoseCaseId } from "@/domain/diagnose/steps";

const CASES: Record<DiagnoseCaseId, DiagnoseCase> = {
  sepsis: sepsisDiagnoseCase,
  "right-lower-belly-pain": rightLowerBellyPainCase,
  "vomiting-and-thirst": vomitingAndThirstCase,
  "pain-after-a-big-meal": painAfterABigMealCase,
  "watery-diarrhea": wateryDiarrheaCase,
  "tired-and-always-cold": tiredAndAlwaysColdCase,
  "chest-pressure-at-work": chestPressureAtWorkCase,
  "sharp-chest-pain": sharpChestPainCase,
  "wheezing-and-tight-chest": wheezingAndTightChestCase,
  "breathless-with-more-sputum": breathlessWithMoreSputumCase,
  "one-sided-headache": oneSidedHeadacheCase,
  "headache-behind-the-eye": headacheBehindTheEyeCase,
  "burning-upper-belly-pain": burningUpperBellyPainCase,
  "upper-belly-pain-and-vomiting": upperBellyPainAndVomitingCase,
};

/** The case for this id, or null if there is no such case. */
export function getDiagnoseCase(id: string): DiagnoseCase | null {
  // Only our own ids: a plain lookup would also find built-in names such as "constructor".
  return Object.hasOwn(CASES, id) ? CASES[id as DiagnoseCaseId] : null;
}

/** Every case, in the order of DIAGNOSE_CASE_IDS. */
export function allDiagnoseCases(): DiagnoseCase[] {
  return DIAGNOSE_CASE_IDS.map((id) => CASES[id]);
}
