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

  it("has an exam with unique ids and a reason for every key maneuver, if it has one", () => {
    const items = c.exam?.items ?? [];
    expect(new Set(items.map((e) => e.id)).size).toBe(items.length);
    for (const e of items.filter((e) => e.key)) expect(e.why, e.id).toBeTruthy();
    for (const e of items) expect(e.source).toBe(c.patient.source);
    for (const e of items.filter((e) => e.sound)) expect(e.sound!.beatsPerMinute, e.id).toBe(c.openingVitals.values.hr);
  });

  it("only calms the patient down with things the student can say", () => {
    for (const id of c.persona?.calmedBy ?? []) expect(historyIds.has(id), id).toBe(true);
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
      "chest-pressure-at-work": ["infarct", "nstemi", "coronary", "heart attack", "angina"],
      "sharp-chest-pain": ["pericard", "viral"],
      "wheezing-and-tight-chest": ["asthma", "nsaid", "ibuprofen", "aspirin", "samter"],
      "breathless-with-more-sputum": ["copd", "emphysema", "smok"],
      "one-sided-headache": ["migraine", "aura"],
      "headache-behind-the-eye": ["cluster", "autonomic"],
      "burning-upper-belly-pain": ["ulcer", "nsaid", "naproxen", "melena"],
      "upper-belly-pain-and-vomiting": ["pancrea", "alcohol", "lipase", "back"],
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
  "chest-pressure-at-work": [
    ["When did the pain start?", "onset"],
    ["What were you doing when it started?", "onset"],
    ["Does the pain go anywhere?", "location"],
    ["Does it go to your arm or jaw?", "location"],
    ["Does anything make it better or worse?", "provoking"],
    ["Does it change when you take a deep breath?", "provoking"],
    ["How would you describe the pain?", "quality"],
    ["Have you had this before?", "previous"],
    ["Were you sweating or nauseous?", "associated"],
    ["Are you short of breath?", "associated"],
    ["Do you have diabetes or high blood pressure?", "pmh"],
    ["What medications do you take?", "meds"],
    ["Any heart problems in your family?", "family"],
    ["Do you smoke?", "smoking"],
    ["Do you use cocaine or other drugs?", "drugs"],
    ["Any leg swelling or recent travel?", "legs"],
    ["Does the pain go to your back?", "back"],
    ["did you have any food before coming in?", "gi"],
    ["have you traveled anywhere in the past 2 weeks", "travel"],
    ["Any long trips lately?", "travel"],
    ["Have you been on bed rest?", "immobility"],
  ],
  "sharp-chest-pain": [
    ["When did it start?", "onset"],
    ["Is it worse when you lie down?", "provoking"],
    ["Does leaning forward help?", "provoking"],
    ["Where is the pain?", "location"],
    ["What does the pain feel like?", "quality"],
    ["Have you been sick recently?", "recent-illness"],
    ["Any fever?", "fever"],
    ["Are you short of breath?", "breathing"],
    ["Are you taking any medications?", "meds"],
    ["Does anyone in your family have heart problems?", "family"],
    ["Do you use any drugs like cocaine?", "drugs"],
    ["Any leg swelling?", "legs"],
    ["Any recent travel?", "travel"],
    ["Did you injure yourself or lift anything heavy?", "trauma"],
  ],
  "wheezing-and-tight-chest": [
    ["When did this start?", "onset"],
    ["Did you take anything before this started?", "trigger"],
    ["Did you take ibuprofen or aspirin?", "trigger"],
    ["Are you wheezing?", "breathing"],
    ["Any rash, hives or lip swelling?", "nose"],
    ["Have you had asthma before?", "previous"],
    ["How bad is it?", "severity"],
    ["Any fever or cough?", "fever"],
    ["Do you have any medical conditions?", "pmh"],
    ["Have you ever had nasal polyps?", "pmh"],
    ["What medications do you take?", "meds"],
    ["Do you have any allergies?", "allergies"],
    ["Does anyone in your family have asthma?", "family"],
    ["Do you smoke?", "smoking"],
    ["Any chest pain?", "chest-pain"],
    ["Any swelling in your legs?", "legs"],
    ["Have you been on a flight recently?", "travel"],
    ["Are you on birth control?", "birth-control"],
  ],
  "breathless-with-more-sputum": [
    ["When did this start?", "onset"],
    ["How far can you usually walk?", "breathing"],
    ["Are you coughing anything up?", "sputum"],
    ["What color is the phlegm?", "sputum"],
    ["Have you been sick recently?", "trigger"],
    ["Any fever?", "fever"],
    ["Any chest pain?", "chest-pain"],
    ["Do you have any lung problems?", "pmh"],
    ["What inhalers do you use?", "meds"],
    ["Do you smoke?", "smoking"],
    ["How many packs a day?", "smoking"],
    ["Have you lost weight?", "weight"],
    ["Any night sweats?", "weight"],
    ["Any leg swelling?", "legs"],
    ["How many pillows do you sleep on?", "legs"],
  ],
  "one-sided-headache": [
    ["When did the headaches start?", "onset"],
    ["How often do you get them?", "onset"],
    ["Where is the headache?", "location"],
    ["What does it feel like?", "quality"],
    ["How long do they last?", "duration"],
    ["Do you get any warning before it starts?", "aura"],
    ["Do you see any flashing lights?", "aura"],
    ["Any nausea or vomiting?", "associated"],
    ["Does light bother you?", "associated"],
    ["What triggers them?", "triggers"],
    ["When was your last period?", "triggers"],
    ["Is this the worst headache of your life?", "red-flags"],
    ["Any fever or stiff neck?", "red-flags"],
    ["What medications do you take?", "meds"],
    ["Are you on birth control?", "meds"],
    ["Does anyone in your family get headaches?", "family"],
    ["Do you smoke?", "smoking"],
  ],
  "headache-behind-the-eye": [
    ["When did these start?", "onset"],
    ["What time do they happen?", "onset"],
    ["How long does each one last?", "duration"],
    ["Where is the pain?", "location"],
    ["What does the pain feel like?", "quality"],
    ["Does your eye water or your nose run?", "eye-nose"],
    ["What do you do during an attack?", "behavior"],
    ["Do you get any aura or nausea?", "nausea-light"],
    ["Have you had this before?", "previous"],
    ["Does alcohol trigger it?", "triggers"],
    ["Any fever or stiff neck?", "red-flags"],
    ["What medications have you tried?", "meds"],
    ["Do you smoke?", "smoking"],
    ["How is your mood?", "mood"],
  ],
  "burning-upper-belly-pain": [
    ["When did the pain start?", "onset"],
    ["Where is the pain?", "location"],
    ["What does it feel like?", "quality"],
    ["Does eating make it better or worse?", "food"],
    ["What color are your stools?", "stool"],
    ["Have you vomited any blood?", "vomit"],
    ["Do you feel dizzy?", "dizzy"],
    ["What medications do you take?", "meds"],
    ["Do you take any painkillers like ibuprofen?", "meds"],
    ["Do you smoke?", "smoking"],
    ["How much alcohol do you drink?", "alcohol"],
    ["Have you lost weight?", "weight"],
    ["Any trouble swallowing?", "weight"],
  ],
  "upper-belly-pain-and-vomiting": [
    ["When did the pain start?", "onset"],
    ["Where is the pain?", "location"],
    ["Does it go to your back?", "location"],
    ["Does leaning forward help?", "position"],
    ["How many times have you vomited?", "nausea"],
    ["How much alcohol do you drink?", "alcohol"],
    ["When was your last drink?", "alcohol"],
    ["Have you had this before?", "previous"],
    ["Is your skin or eyes yellow?", "stool-urine"],
    ["Have you ever had gallstones?", "pmh"],
    ["What medications do you take?", "meds"],
    ["Do you smoke?", "smoking"],
    ["Any chest pain?", "chest"],
    ["Do your hands shake when you don't drink?", "withdrawal"],
  ],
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
  ["chest-pressure-at-work", "NSTEMI", "nstemi"],
  ["chest-pressure-at-work", "acute coronary syndrome", "nstemi"],
  ["chest-pressure-at-work", "heart attack", "nstemi"],
  ["chest-pressure-at-work", "unstable angina", "unstable-angina"],
  ["chest-pressure-at-work", "STEMI", "stemi"],
  ["chest-pressure-at-work", "aortic dissection", "dissection"],
  ["sharp-chest-pain", "acute pericarditis", "pericarditis"],
  ["sharp-chest-pain", "viral pericarditis", "pericarditis"],
  ["sharp-chest-pain", "myocarditis", "myocarditis"],
  ["sharp-chest-pain", "myopericarditis", "myopericarditis"],
  ["wheezing-and-tight-chest", "asthma exacerbation", "nerd"],
  ["wheezing-and-tight-chest", "NSAID-exacerbated respiratory disease", "nerd"],
  ["wheezing-and-tight-chest", "aspirin exacerbated respiratory disease", "nerd"],
  ["wheezing-and-tight-chest", "anaphylaxis", "anaphylaxis"],
  ["breathless-with-more-sputum", "COPD exacerbation", "aecopd"],
  ["breathless-with-more-sputum", "acute exacerbation of COPD", "aecopd"],
  ["breathless-with-more-sputum", "pneumonia", "pneumonia"],
  ["breathless-with-more-sputum", "congestive heart failure", "chf"],
  ["one-sided-headache", "migraine with aura", "migraine-aura"],
  ["one-sided-headache", "migraine", "migraine"],
  ["one-sided-headache", "tension headache", "tension"],
  ["headache-behind-the-eye", "cluster headache", "cluster"],
  ["headache-behind-the-eye", "trigeminal neuralgia", "trigeminal-neuralgia"],
  ["headache-behind-the-eye", "migraine", "migraine"],
  ["burning-upper-belly-pain", "peptic ulcer disease", "pud"],
  ["burning-upper-belly-pain", "bleeding duodenal ulcer", "pud"],
  ["burning-upper-belly-pain", "NSAID induced gastric ulcer", "pud"],
  ["burning-upper-belly-pain", "upper GI bleed", "ugib"],
  ["burning-upper-belly-pain", "gastritis", "gastritis"],
  ["upper-belly-pain-and-vomiting", "acute pancreatitis", "pancreatitis"],
  ["upper-belly-pain-and-vomiting", "alcoholic pancreatitis", "pancreatitis"],
  ["upper-belly-pain-and-vomiting", "gallstone pancreatitis", "gallstone-pancreatitis"],
  ["upper-belly-pain-and-vomiting", "perforated ulcer", "pud"],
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
