// What makes a patient feel like a person: his mood, and noticing when he is
// asked the same thing twice. Pure rules; his words are in the case file.

import { askedItemIds, type Attempt } from "./attempt";
import type { Persona } from "./case-types";
import type { PatientReply } from "./history";

export type Mood = "worried" | "calmer";

/** He starts out worried and calms down once the student is kind or asks what worries him. */
export function moodOf(persona: Persona, attempt: Attempt): Mood {
  const asked = askedItemIds(attempt);
  return persona.calmedBy.some((id) => asked.includes(id)) ? "calmer" : "worried";
}

/** What he says: the written answer, with a short remark first if he has already given it. */
export function inHisWords(persona: Persona | undefined, attempt: Attempt, reply: PatientReply): string {
  if (!persona || !reply.matched) return reply.text;
  const timesBefore = attempt.asked.filter((q) => q.replies.some((r) => r.itemId === reply.item.id)).length;
  if (timesBefore === 0) return reply.text;
  return `${persona.askedAgain[(timesBefore - 1) % persona.askedAgain.length]} ${reply.text}`;
}
