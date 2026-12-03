// Checks every Diagnose-mode case for broken links in its data, and checks
// that the keyword patient understands typical questions in each synthetic case.

import { describe, expect, it } from "vitest";

import { getCase as getDiagnoseCase, listCaseSummaries } from "@/services/cases";
import type { DiagnoseCase } from "@/domain/diagnose/case-types";
import { matchDiagnosis } from "@/domain/diagnose/grade";
import { askPatient } from "@/domain/diagnose/history";
import { DIAGNOSE_CASE_IDS } from "@/domain/diagnose/steps";

const ALL = DIAGNOSE_CASE_IDS.map((id) => getDiagnoseCase(id)!);
const SYNTHETIC = ALL.filter((c) => c.origin === "synthetic");

/** Lower and upper bound of a range like "4.5–11.0", "< 0.4" or "> 50". */
function parseRange(range: string): { low: number; high: number } | null {
  const between = range.match(/^([\d.]+)–([\d.]+)$/);
  if (between) return { low: Number(between[1]), high: Number(between[2]) };
  const below = range.match(/^< ([\d.]+)$/);
  if (below) return { low: -Infinity, high: Number(below[1]) };
  const above = range.match(/^> ([\d.]+)$/);
  if (above) return { low: Number(above[1]), high: Infinity };
  return null;
}

describe.each(ALL.map((c) => [c.id, c] as [string, DiagnoseCase]))("case %s", (_id, c) => {
  const historyIds = new Set(c.history.map((h) => h.id));
  const testIds = new Set(c.tests.map((t) => t.id));
  const diagnosisIds = new Set(c.diagnoses.map((d) => d.id));

  it("has unique ids", () => {
    expect(historyIds.size).toBe(c.history.length);
    expect(testIds.size).toBe(c.tests.length);
    expect(diagnosisIds.size).toBe(c.diagnoses.length);
  });

  it("explains why every key history item matters", () => {
    for (const h of c.history.filter((h) => h.key)) expect(h.why, h.id).toBeTruthy();
  });

  it("points the answer key at real diagnoses and tests", () => {
    expect(diagnosisIds.has(c.answerKey.diagnosisId)).toBe(true);
    for (const id of [...c.answerKey.partialIds, ...c.answerKey.alternativeIds]) expect(diagnosisIds.has(id), id).toBe(true);
    for (const p of c.answerKey.plan) expect(testIds.has(p.testId), p.testId).toBe(true);
    expect(c.answerKey.supportingFindings.length).toBeGreaterThanOrEqual(4);
  });

  it("links every chart gap to a history item", () => {
    expect(c.chart.gaps.length).toBeGreaterThan(0);
    for (const g of c.chart.gaps) expect(historyIds.has(g.historyItemId), g.historyItemId).toBe(true);
  });

  it("matches every diagnosis label to itself", () => {
    for (const d of c.diagnoses) expect(matchDiagnosis(c.diagnoses, d.label), d.label).toBe(d.id);
  });

  it("flags lab values that are out of range, and only those", () => {
    for (const t of c.tests) {
      for (const row of t.rows ?? []) {
        const range = parseRange(row.range);
        expect(range, `${t.id} ${row.name} range "${row.range}"`).not.toBeNull();
        const v = Number(row.value);
        const expected = v > range!.high ? "H" : v < range!.low ? "L" : undefined;
        expect(row.flag, `${t.id} ${row.name} ${row.value}`).toBe(expected);
      }
    }
  });

  it("keeps the MAP consistent with the blood pressure", () => {
    if (!c.openingVitals.bp) return;
    const { systolic, diastolic } = c.openingVitals.bp;
    expect(Math.abs(c.openingVitals.values.map - (systolic + 2 * diastolic) / 3)).toBeLessThanOrEqual(1);
  });
});

describe("synthetic cases", () => {
  it("are labelled synthetic everywhere", () => {
    for (const c of SYNTHETIC) {
      expect(c.patient.source).toBe("synthetic");
      expect(c.chart.source).toBe("synthetic");
      expect(c.answerKey.diagnosisSource).toBe("synthetic");
      for (const t of c.tests) expect(t.source).toBe("synthetic");
      expect(c.about.toLowerCase()).toContain("synthetic");
    }
  });

  it("don't give the diagnosis away before the student submits", () => {
    const giveaways: Record<string, string[]> = {
      "right-lower-belly-pain": ["appendic", "appendix"],
      "vomiting-and-thirst": ["diabet", "ketoacid", "dka", "insulin"],
      "pain-after-a-big-meal": ["gallbladder", "gallstone", "cholecyst", "biliary"],
      "watery-diarrhea": ["difficile", "c. diff", "clindamycin", "antibiotic", "colitis"],
      "tired-and-always-cold": ["thyroid", "hashimoto"],
    };
    for (const c of SYNTHETIC) {
      const shown = [c.id, c.title, c.blurb, c.chiefComplaint.text, c.setting.text, c.chatIntro, c.openingVitals.note].join(" ").toLowerCase();
      for (const word of giveaways[c.id]) expect(shown, `${c.id}: ${word}`).not.toContain(word);
    }
  });

  it("all appear in the case list", () => {
    expect(listCaseSummaries().map((s) => s.id)).toEqual([...DIAGNOSE_CASE_IDS]);
  });
});

// Typical questions a student might type, and the history item each should hit.
const SAMPLE_QUESTIONS: Record<string, [string, string][]> = {
  "right-lower-belly-pain": [
    ["When did the pain start?", "onset"],
    ["Where is the pain?", "location"],
    ["Has the pain moved anywhere?", "location"],
    ["Does anything make it worse?", "provoking"],
    ["How bad is the pain out of 10?", "severity"],
    ["Can you describe the pain?", "quality"],
    ["How is your appetite?", "appetite"],
    ["Any nausea or vomiting?", "nausea"],
    ["Have you had a fever?", "fever"],
    ["Is anyone else sick?", "food"],
    ["Have you ever had surgery?", "surgeries"],
    ["Do you still have your appendix?", "surgeries"],
    ["Are you taking any medications?", "meds"],
    ["Any diarrhea?", "bowel"],
    ["Any burning when you pee?", "urinary"],
    ["Any pain in your testicles?", "testicular"],
    ["Where do you live?", "living"],
    ["Are you sexually active?", "sexual"],
  ],
  "vomiting-and-thirst": [
    ["How long has this been going on?", "onset"],
    ["Have you been really thirsty?", "thirst"],
    ["How much are you drinking each day?", "thirst"],
    ["Are you peeing more than usual?", "urinary"],
    ["Have you lost any weight?", "weight"],
    ["How many times have you vomited?", "nausea"],
    ["Do you have any belly pain?", "abdominal"],
    ["Is it hard to breathe?", "breathing"],
    ["Has your roommate noticed anything?", "breath-smell"],
    ["Have you been sick recently?", "recent-illness"],
    ["Do you have any medical conditions?", "pmh"],
    ["Do you take insulin or any medications?", "meds"],
    ["Does anyone in your family have diabetes?", "family"],
    ["Do you drink alcohol?", "alcohol"],
    ["When was your last period?", "menstrual"],
    ["Could you be pregnant?", "menstrual"],
  ],
  "pain-after-a-big-meal": [
    ["When did the pain start?", "onset"],
    ["Where exactly is the pain?", "location"],
    ["Does it go to your shoulder or back?", "location"],
    ["Has this ever happened before?", "previous"],
    ["Any fever or chills?", "fever"],
    ["Have you vomited?", "nausea"],
    ["Is your skin or eyes yellow?", "jaundice"],
    ["What color is your urine?", "jaundice"],
    ["Have you had any surgeries?", "surgeries"],
    ["Have you lost weight recently?", "weight"],
    ["Are you on a diet?", "weight"],
    ["Any family history of medical problems?", "family"],
    ["How much alcohol do you drink?", "alcohol"],
    ["Any chest pain?", "chest"],
  ],
  "watery-diarrhea": [
    ["When did the diarrhea start?", "onset"],
    ["How many times a day are you going?", "stool"],
    ["Is there blood in your stool?", "stool"],
    ["Any belly pain or cramps?", "pain"],
    ["Have you had a fever?", "fever"],
    ["Have you taken any antibiotics recently?", "antibiotics"],
    ["Have you traveled anywhere?", "food"],
    ["Is anyone else sick at home?", "food"],
    ["Do you feel dizzy when you stand up?", "dizzy"],
    ["What medications do you take?", "meds"],
    ["Do you take anything for acid?", "meds"],
    ["Have you been in a hospital or nursing home?", "living"],
    ["How is your urine?", "urinary"],
    ["Any allergies?", "allergies"],
  ],
  "tired-and-always-cold": [
    ["When did this start?", "onset"],
    ["How are you sleeping?", "fatigue"],
    ["Do you feel cold a lot?", "cold"],
    ["Any changes in your weight?", "weight"],
    ["Any constipation?", "bowel"],
    ["Any changes to your skin or hair?", "skin-hair"],
    ["How are your periods?", "menstrual"],
    ["Have you noticed any swelling in your neck?", "neck"],
    ["How is your mood?", "mood"],
    ["Any thoughts of hurting yourself?", "mood"],
    ["What medications are you on?", "meds"],
    ["Are you still taking the sertraline?", "meds"],
    ["Does anyone in your family have thyroid problems?", "family"],
    ["Do you have any medical conditions?", "pmh"],
  ],
};

describe.each(Object.entries(SAMPLE_QUESTIONS))("the %s patient understands", (caseId, questions) => {
  const c = getDiagnoseCase(caseId)!;
  it.each(questions)("%s", (question, expectedId) => {
    const reply = askPatient(c.history, question);
    expect(reply.matched && reply.item.id).toBe(expectedId);
  });
});

// Ways a student might write the diagnosis, and what each should be read as.
const SAMPLE_DIAGNOSES: [string, string, string][] = [
  ["right-lower-belly-pain", "appendicitis", "appendicitis"],
  ["right-lower-belly-pain", "Acute appendicitis", "appendicitis"],
  ["right-lower-belly-pain", "ruptured appendix", "perforated"],
  ["right-lower-belly-pain", "kidney stone", "kidney-stone"],
  ["vomiting-and-thirst", "DKA", "dka"],
  ["vomiting-and-thirst", "type 1 diabetes with DKA", "dka"],
  ["vomiting-and-thirst", "diabetic ketoacidosis", "dka"],
  ["vomiting-and-thirst", "new onset type 1 diabetes", "new-diabetes"],
  ["vomiting-and-thirst", "alcoholic ketoacidosis", "aka"],
  ["pain-after-a-big-meal", "acute cholecystitis", "cholecystitis"],
  ["pain-after-a-big-meal", "calculous cholecystitis", "cholecystitis"],
  ["pain-after-a-big-meal", "biliary colic", "biliary-colic"],
  ["pain-after-a-big-meal", "gallstone pancreatitis", "pancreatitis"],
  ["pain-after-a-big-meal", "heart attack", "mi"],
  ["watery-diarrhea", "C. diff colitis", "cdiff"],
  ["watery-diarrhea", "Clostridioides difficile infection", "cdiff"],
  ["watery-diarrhea", "pseudomembranous colitis", "cdiff"],
  ["watery-diarrhea", "norovirus", "norovirus"],
  ["watery-diarrhea", "ischemic colitis", "ischemic"],
  ["tired-and-always-cold", "hypothyroidism", "hashimoto"],
  ["tired-and-always-cold", "Hashimoto's thyroiditis", "hashimoto"],
  ["tired-and-always-cold", "subclinical hypothyroidism", "subclinical"],
  ["tired-and-always-cold", "central hypothyroidism", "central"],
  ["tired-and-always-cold", "depression", "depression"],
];

describe("diagnoses typed in free text", () => {
  it.each(SAMPLE_DIAGNOSES)("%s: %s", (caseId, text, expectedId) => {
    const c = getDiagnoseCase(caseId)!;
    expect(matchDiagnosis(c.diagnoses, text)).toBe(expectedId);
  });
});
