// The shape of one Diagnose-mode case. Every case (the MIMIC-based sepsis case
// and the synthetic cases) is plain data in this shape, so the pages never
// need to know which condition they are showing.

/**
 * Where a piece of case information came from. We show this next to the
 * information, so students (and graders) can tell real data from what the
 * team wrote to fill gaps in the record.
 */
export type Source = "mimic-demo" | "team" | "synthetic";

export const SOURCE_LABELS: Record<Source, string> = {
  "mimic-demo": "Real record (MIMIC-IV demo)",
  team: "Written by the team",
  synthetic: "Synthetic case (written by the team)",
};

/** Where a whole case comes from: a real de-identified stay, or written from scratch. */
export type CaseOrigin = "real-record" | "synthetic";

/** Body systems, used to group and filter cases on the landing page. */
export type CaseSystem =
  | "Respiratory"
  | "Cardiovascular"
  | "Gastrointestinal"
  | "Endocrine"
  | "Infectious disease"
  | "Neurology"
  | "Reproductive";

export const CASE_SYSTEMS: CaseSystem[] = [
  "Cardiovascular",
  "Respiratory",
  "Gastrointestinal",
  "Neurology",
  "Endocrine",
  "Infectious disease",
  "Reproductive",
];

/**
 * The presenting complaint a case is practiced under, like an OSCE station:
 * the student only knows the complaint, and several diagnoses can sit behind it.
 */
export type CaseStation =
  | "Chest pain"
  | "Shortness of breath & wheezing"
  | "Headache"
  | "Abdominal pain"
  | "Diarrhea"
  | "Cough & fever"
  | "Vomiting & thirst"
  | "Fatigue & low mood";

export const CASE_STATIONS: CaseStation[] = [
  "Chest pain",
  "Shortness of breath & wheezing",
  "Cough & fever",
  "Headache",
  "Abdominal pain",
  "Diarrhea",
  "Vomiting & thirst",
  "Fatigue & low mood",
];

export type VitalKey = "hr" | "map" | "rr" | "spo2" | "temp_f";

/** History sections tracked on the Work-up page (MVP-4). */
export type HistoryCategory = "hpi" | "pmh" | "family" | "social" | "ros";

/** One thing the patient (or family) can tell the student. */
export type HistoryItem = {
  id: string;
  /** "intro" items (greetings) are answered but not tracked or graded. */
  category: HistoryCategory | "intro";
  /** Short label for the tracker, e.g. "Onset" or "Allergies". */
  label: string;
  /**
   * Words or phrases that mean the student asked about this. Terms match whole
   * words; a trailing * matches the start of a word ("smok*" matches "smoker").
   */
  terms: string[];
  answer: string;
  /** Who answers: "Patient", or a relative such as "Daughter" or "Mother". */
  speaker: string;
  /** Key items count toward the history score, like an OSCE checklist. */
  key: boolean;
  /** Why it matters, shown in Feedback if the student missed it. */
  why?: string;
  /**
   * A pertinent negative: the answer is a "no" that makes another diagnosis
   * less likely. Says which one, e.g. "a blood clot in the lung". Feedback only.
   */
  arguesAgainst?: string;
  /** For talking to the patient well (a kind word, asking about worries). Feedback only. */
  manner?: { label: string; why: string };
  /** What the AI is told about an "intro" item instead of the reply, so it knows when to pick it. */
  aiHint?: string;
};

/** Where on the body an exam maneuver is done, head to toe. */
export type ExamRegion = "Overall" | "Neck" | "Heart" | "Lungs" | "Chest wall" | "Belly" | "Arms & legs";

/** One thing the student can do to examine the patient, and what they find. */
export type ExamItem = {
  id: string;
  region: ExamRegion;
  label: string;
  finding: string;
  /** Key maneuvers are the ones Feedback mentions when they were skipped. */
  key: boolean;
  why?: string;
  /** A heartbeat the app plays for this maneuver, and the same thing in words. */
  sound?: { beatsPerMinute: number; words: string };
  source: Source;
};

/** Portraits we have drawn (ui/diagnose/portrait.tsx). */
export type PortraitId = "daniel";

/** What makes the patient feel like a person. Every word still comes from the case file. */
export type Persona = {
  portrait: PortraitId;
  /** How the patient looks, to follow "Daniel is ...", and for screen readers. */
  looks: { worried: string; calmer: string };
  /** History items that calm him down once the student has asked or said them. */
  calmedBy: string[];
  /** Said before an answer he has already given, in turn. */
  askedAgain: string[];
};

/** One line of a lab report. flag is set when the value is outside the range. */
export type LabRow = { name: string; value: string; unit: string; range: string; flag?: "H" | "L" };

/** A test the student can order. */
export type TestItem = {
  id: string;
  label: string;
  detail: string;
  /** What comes back, shown on Results: a summary or an imaging/culture read. Never sent to the browser before submitting. */
  result: string;
  /** Lab values, shown as a lab report under the summary. Imaging and cultures leave this out. */
  rows?: LabRow[];
  source: Source;
};

/**
 * A diagnosis the student can name in the differential. The student types
 * free text; it matches this option if it is the label, or if it contains every
 * word of one synonym, in any order ("seps* pneumon*" matches "pneumonia with
 * sepsis"). A trailing * matches the start of a word, as in history terms.
 */
export type DiagnosisOption = { id: string; label: string; synonyms: string[] };

/** What the rule-based grader compares the student's submission against. */
export type AnswerKey = {
  /** The real diagnosis (#1 in the key). */
  diagnosisId: string;
  diagnosisSource: Source;
  /** Close but incomplete answers for #1 (e.g. "pneumonia" without the sepsis). Half credit. */
  partialIds: string[];
  /** Reasonable alternatives that earn credit in slots #2 and #3. */
  alternativeIds: string[];
  /** Findings that support #1; each one mentioned earns credit. */
  supportingFindings: { label: string; terms: string[] }[];
  /** Tests in the key's work-up plan, each with where it came from. */
  plan: { testId: string; source: Source; why: string }[];
  teachingPoints: string[];
};

/**
 * The patient's chart, as the student would see it before walking in (MVP-2).
 * Like real charts it can be incomplete or out of date; `gaps` lists what it
 * gets wrong, so Results can credit students who checked with the patient.
 */
export type PatientChart = {
  source: Source;
  lastUpdated: string;
  problems: string[];
  medications: string[];
  allergies: string[];
  immunizations: string[];
  visits: { when: string; where: string; note: string }[];
  pastLabs: { when: string; results: string }[];
  gaps: {
    id: string;
    /** What the chart says vs. what is true. */
    label: string;
    /** Asking about this history item uncovers the gap. */
    historyItemId: string;
    why: string;
  }[];
};

export type DiagnoseCase = {
  id: string;
  /** Short title shown on the Patient page, e.g. "Cough, fever and confusion". Never the diagnosis. */
  title: string;
  origin: CaseOrigin;
  system: CaseSystem;
  /** The OSCE-style station (presenting complaint) this case is practiced under. */
  station: CaseStation;
  /** One line for the case list, from the student's point of view. Never the diagnosis. */
  blurb: string;
  /** Where the student meets the patient, for the case list: "Emergency department", "Clinic". */
  place: string;
  /** "About this case" note on the Patient page: what is real and what was written. */
  about: string;
  /** First line in the history chat, before the student asks anything. */
  chatIntro: string;
  /** name is made up for every case (the real records are de-identified). */
  patient: { name: string; age: number; sex: "F" | "M"; source: Source };
  /** What the patient (or family) says brought them in, in their own words. */
  chiefComplaint: { text: string; source: Source };
  /** Where and how the student meets the patient. */
  setting: { text: string; source: Source };
  /** First set of vitals the student sees. */
  openingVitals: {
    values: Record<VitalKey, number>;
    /** Systolic/diastolic when the case has them (the MIMIC extract only has MAP). */
    bp?: { systolic: number; diastolic: number };
    note: string;
    source: Source;
  };
  chart: PatientChart;
  history: HistoryItem[];
  /** The physical exam, for cases that have one. takeaway is shown in Feedback. */
  exam?: { items: ExamItem[]; takeaway: string };
  persona?: Persona;
  tests: TestItem[];
  diagnoses: DiagnosisOption[];
  answerKey: AnswerKey;
};
