// One student's attempt at one case: what they asked, what they ordered and
// what they submitted. Pure data + helpers (tested in attempt.test.ts). The
// React side that stores it lives in components/diagnose/attempt-provider.tsx.

export type AskedQuestion = {
  question: string;
  /** Usually one; a question about several things ("Do you smoke or drink?") gets one for each. */
  replies: {
    text: string;
    speaker: string;
    /** The history item this answers, or null if nothing in the case matched. */
    itemId: string | null;
  }[];
};

/** A question the student already asked, sent along so the patient understands follow-ups ("How much?"). */
export type EarlierQuestion = { question: string; itemIds: string[] };

/** How many earlier questions the patient keeps in mind. */
export const EARLIER_QUESTIONS = 2;

export type Submission = {
  /** Ranked differentials, #1 first. Each is the text the student entered. */
  differentials: [string, string, string];
  supportingFindings: string;
  planNote: string;
  submittedAt: string;
};

/** What is typed in the diagnosis form so far, so a page refresh doesn't lose it. */
export type Draft = { differentials: [string, string, string]; supportingFindings: string; planNote: string };

const EMPTY_DRAFT: Draft = { differentials: ["", "", ""], supportingFindings: "", planNote: "" };

export type Attempt = {
  caseId: string;
  asked: AskedQuestion[];
  /** Ids of the exam maneuvers done. */
  examined: string[];
  testsOrdered: string[];
  draft: Draft;
  submission: Submission | null;
  /** Practice mode shows the full history checklist (hints). */
  practiceMode: boolean;
  /** True once practice mode was turned on in this attempt, even if turned off again. Results notes it. */
  usedPracticeMode: boolean;
};

export function emptyAttempt(caseId: string): Attempt {
  return { caseId, asked: [], examined: [], testsOrdered: [], draft: EMPTY_DRAFT, submission: null, practiceMode: false, usedPracticeMode: false };
}

function itemIdsOf(asked: AskedQuestion): string[] {
  return asked.replies.flatMap((r) => (r.itemId ? [r.itemId] : []));
}

/** The latest questions and what they matched, oldest first. */
export function earlierQuestions(attempt: Attempt): EarlierQuestion[] {
  return attempt.asked.slice(-EARLIER_QUESTIONS).map((q) => ({ question: q.question, itemIds: itemIdsOf(q) }));
}

/** Ids of the history items the student has covered so far. */
export function askedItemIds(attempt: Attempt): string[] {
  return [...new Set(attempt.asked.flatMap(itemIdsOf))];
}

/** How many questions matched nothing in the case (used to alternate those replies). */
export function offTopicCount(attempt: Attempt): number {
  return attempt.asked.filter((q) => itemIdsOf(q).length === 0).length;
}

/** Adds a test once; ordering it again does nothing. */
export function orderTest(attempt: Attempt, testId: string): Attempt {
  if (attempt.testsOrdered.includes(testId)) return attempt;
  return { ...attempt, testsOrdered: [...attempt.testsOrdered, testId] };
}

/** Takes a test off the plan again. Results only come back after submitting, so nothing was given away. */
export function removeTest(attempt: Attempt, testId: string): Attempt {
  return { ...attempt, testsOrdered: attempt.testsOrdered.filter((id) => id !== testId) };
}

/** Does one exam maneuver; doing it again changes nothing. */
export function examine(attempt: Attempt, examId: string): Attempt {
  if (attempt.examined.includes(examId)) return attempt;
  return { ...attempt, examined: [...attempt.examined, examId] };
}

/** True once there is anything to lose by starting over. */
export function hasStarted(attempt: Attempt): boolean {
  const { differentials, supportingFindings, planNote } = attempt.draft;
  return (
    attempt.asked.length + attempt.examined.length + attempt.testsOrdered.length > 0 ||
    attempt.submission !== null ||
    [...differentials, supportingFindings, planNote].some((text) => text.trim() !== "")
  );
}

/** Turns practice mode on or off. Turning it on is remembered for Results. */
export function setPracticeMode(attempt: Attempt, on: boolean): Attempt {
  return { ...attempt, practiceMode: on, usedPracticeMode: attempt.usedPracticeMode || on };
}

/** True when all three differentials are filled in. */
export function canSubmit(differentials: string[]): boolean {
  return differentials.length === 3 && differentials.every((d) => d.trim().length > 0);
}

const isString = (v: unknown): v is string => typeof v === "string";

function parseAsked(value: unknown): AskedQuestion[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((q) => {
    if (!q || typeof q !== "object") return [];
    const { question, replies, reply, speaker, itemId } = q as Record<string, unknown>;
    // Attempts saved before a question could have several replies hold one reply directly.
    const parsed = parseReplies(Array.isArray(replies) ? replies : [{ text: reply, speaker, itemId }]);
    return isString(question) && parsed.length > 0 ? [{ question, replies: parsed }] : [];
  });
}

function parseReplies(values: unknown[]): AskedQuestion["replies"] {
  return values.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const { text, speaker, itemId } = r as Record<string, unknown>;
    return isString(text) && isString(speaker) ? [{ text, speaker, itemId: isString(itemId) ? itemId : null }] : [];
  });
}

function parseDraft(value: unknown): Draft | null {
  if (!value || typeof value !== "object") return null;
  const { differentials, supportingFindings, planNote } = value as Record<string, unknown>;
  if (!Array.isArray(differentials) || differentials.length !== 3 || !differentials.every(isString)) return null;
  return {
    differentials: [differentials[0], differentials[1], differentials[2]],
    supportingFindings: isString(supportingFindings) ? supportingFindings : "",
    planNote: isString(planNote) ? planNote : "",
  };
}

/** A submission is a draft with the time it was handed in. */
function parseSubmission(value: unknown): Submission | null {
  const draft = parseDraft(value);
  if (!draft) return null;
  const { submittedAt } = value as Record<string, unknown>;
  return { ...draft, submittedAt: isString(submittedAt) ? submittedAt : "" };
}

/**
 * Reads a saved attempt (from sessionStorage, or sent to the server for
 * grading) and checks its shape field by field, so a corrupted, outdated or
 * hand-made value can't crash the page or the grader.
 */
export function parseAttempt(raw: string | null, caseId: string): Attempt {
  if (!raw) return emptyAttempt(caseId);
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (!value || value.caseId !== caseId || !Array.isArray(value.asked) || !Array.isArray(value.testsOrdered)) {
      return emptyAttempt(caseId);
    }
    return {
      caseId,
      asked: parseAsked(value.asked),
      // Attempts saved before these existed don't have them.
      examined: Array.isArray(value.examined) ? [...new Set(value.examined.filter(isString))] : [],
      testsOrdered: [...new Set(value.testsOrdered.filter(isString))],
      draft: parseDraft(value.draft) ?? EMPTY_DRAFT,
      submission: parseSubmission(value.submission),
      practiceMode: value.practiceMode === true,
      usedPracticeMode: value.usedPracticeMode === true,
    };
  } catch {
    return emptyAttempt(caseId);
  }
}
