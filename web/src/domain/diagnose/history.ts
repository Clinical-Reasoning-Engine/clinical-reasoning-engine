// The keyword patient: matches the student's free-text question to the case's
// history items by keywords. It is the fallback for the AI patient
// (ai-patient.ts, called by services/patient.ts), which returns the same shape.

import type { HistoryCategory, HistoryItem } from "./case-types";

/** Why the keyword patient answered instead of the AI. */
export type KeywordReason = "unavailable" | "signed-out" | "too-many";

export type PatientReply =
  | { matched: true; item: HistoryItem; speaker: HistoryItem["speaker"]; text: string }
  | { matched: false; speaker: "Patient"; text: string };

/** Said when no history item matches, alternating so it doesn't feel canned. */
export const OFF_TOPIC_REPLIES = [
  "Sorry, I didn't understand the question.",
  "I think we should get back to why we're here.",
];

/** Longest question the chat accepts. */
export const MAX_QUESTION_LENGTH = 300;

/** The patient's reply for one history item. */
export function replyFrom(item: HistoryItem): PatientReply {
  return { matched: true, item, speaker: item.speaker, text: item.answer };
}

/** An off-topic reply; the count of earlier ones picks which. */
export function offTopicReply(offTopicCount: number): PatientReply {
  return { matched: false, speaker: "Patient", text: OFF_TOPIC_REPLIES[offTopicCount % OFF_TOPIC_REPLIES.length] };
}

/** Lowercase, keep letters/numbers, collapse spaces: "Any CHEST pain?!" -> "any chest pain". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The item without what only Feedback may show, for sending to the browser before the student submits. */
export function withoutFeedback({ id, category, label, terms, answer, speaker, key }: HistoryItem): HistoryItem {
  return { id, category, label, terms, answer, speaker, key };
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Does a term appear in already-normalized text? Terms match whole words
 * ("hi" matches "hi there", not "history"). A trailing * matches the start of
 * a word instead: "smok*" matches "smoke", "smoking" and "smoker".
 */
export function termMatches(normalizedText: string, term: string): boolean {
  const prefix = term.endsWith("*");
  const t = normalize(prefix ? term.slice(0, -1) : term);
  if (!t) return false;
  return new RegExp(`\\b${escapeRegex(t)}${prefix ? "" : "\\b"}`).test(normalizedText);
}

// Words that say when, not what. "Did you have any food before coming in?" is
// about food, so "food" must beat "before", and "traveled" beats "in the past".
const TIME_WORDS = new Set(["before", "first", "time", "ever", "had", "in", "the", "past", "last", "lately", "recently", "happened"]);

/** Whether a term names a topic, instead of only saying when. */
function namesTopic(term: string): boolean {
  return normalize(term).split(" ").some((word) => !TIME_WORDS.has(word));
}

/** More than any question's matching words can add up to, so a topic always beats time words. */
const TOPIC_BONUS = 1_000;

/**
 * How well a question matches one item. Each matching term adds its word count,
 * so a specific phrase ("getting worse", 2) beats a single word ("worse", 1).
 * An item matched by its topic beats one matched only by words about time.
 */
export function matchScore(question: string, item: HistoryItem): number {
  const q = normalize(question);
  let score = 0;
  let onTopic = false;
  for (const term of item.terms) {
    if (!termMatches(q, term)) continue;
    score += normalize(term.replace(/\*$/, "")).split(" ").length;
    onTopic ||= namesTopic(term);
  }
  return onTopic ? score + TOPIC_BONUS : score;
}

/**
 * Answers one question. The best-scoring item wins (ties go to the item listed
 * first). No match gets an off-topic reply; offTopicCount picks which one.
 */
export function askPatient(items: HistoryItem[], question: string, offTopicCount = 0): PatientReply {
  let best: HistoryItem | null = null;
  let bestScore = 0;
  for (const item of items) {
    const score = matchScore(question, item);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best ? replyFrom(best) : offTopicReply(offTopicCount);
}

export const CATEGORY_LABELS: Record<HistoryCategory, string> = {
  hpi: "History of present illness (OPQRST)",
  pmh: "Past medical history, meds, allergies",
  family: "Family history",
  social: "Social history",
  ros: "Review of systems",
};

export const CATEGORY_ORDER: HistoryCategory[] = ["hpi", "pmh", "family", "social", "ros"];

export type CategoryCoverage = {
  category: HistoryCategory;
  items: { id: string; label: string; asked: boolean }[];
};

/**
 * What the tracker shows. Normally only topics already covered, so it can't be
 * used as a cheat sheet; in practice mode every topic, as a checklist.
 */
export function trackerView(items: HistoryItem[], askedIds: Iterable<string>, practiceMode: boolean): CategoryCoverage[] {
  const groups = coverage(items, askedIds);
  if (practiceMode) return groups;
  return groups.map((g) => ({ ...g, items: g.items.filter((i) => i.asked) }));
}

/** For the tracker: every tracked item, grouped by category, and whether it has been asked. */
export function coverage(items: HistoryItem[], askedIds: Iterable<string>): CategoryCoverage[] {
  const asked = new Set(askedIds);
  return CATEGORY_ORDER.map((category) => ({
    category,
    items: items
      .filter((i) => i.category === category)
      .map((i) => ({ id: i.id, label: i.label, asked: asked.has(i.id) })),
  }));
}
