// Service layer: the patient answers one history question. The AI patient
// understands the question when an LLM key is set; the keyword patient takes
// over when there is no key, or when the LLM is slow, down or rate limited.
//
// Anyone can call the server action behind this directly, so the input is
// treated as untrusted, and the replies are only ever text from the case file.

import { getDiagnoseCase } from "@/data-access/cases";
import { callLLM, LLMError, llmFailureReason, llmReady } from "@/data-access/llm";
import { isFollowUp, matchingMessage, matchingPrompt, matchingSchema, MAX_REPLIES, repliesFromMatch } from "@/domain/diagnose/ai-patient";
import { EARLIER_QUESTIONS, type EarlierQuestion } from "@/domain/diagnose/attempt";
import type { HistoryItem } from "@/domain/diagnose/case-types";
import { askPatient, MAX_QUESTION_LENGTH, normalize, type PatientReply } from "@/domain/diagnose/history";
import { describeError, inLayer, tagError } from "@/shared/layer-error";

/** by: who understood the question, so the chat can say when it's only the keyword patient. */
export type PatientResponse =
  | { ok: true; by: "ai" | "keywords"; replies: PatientReply[] }
  | { ok: false; reason: "unknown-case" | "bad-question" };

// What the LLM answered, by case and question, so a repeated question gets the
// same reply and doesn't use up the rate limit. A follow-up ("How much?") also
// depends on the questions before it. Lives as long as the server instance.
const MAX_REMEMBERED = 2_000;
const remembered = new Map<string, unknown>();

function remember(key: string, answer: unknown) {
  if (remembered.size >= MAX_REMEMBERED) remembered.delete(remembered.keys().next().value!);
  remembered.set(key, answer);
}

let saidNoKey = false;

/** Says once per server instance that there is no key: every question would repeat it otherwise. */
function warnNoKey() {
  if (saidNoKey) return;
  saidNoKey = true;
  console.warn("AI patient unavailable (no-key), using the keyword patient: GROQ_API_KEY is not set in this deployment.");
}

/** The browser sends the earlier questions, so keep only well-formed ones and ids this case has. */
function checkEarlier(history: HistoryItem[], earlier: unknown): EarlierQuestion[] {
  if (!Array.isArray(earlier)) return [];
  return earlier.slice(-EARLIER_QUESTIONS).flatMap((e: unknown) => {
    if (!e || typeof e !== "object") return [];
    const { question, itemIds } = e as Record<string, unknown>;
    if (typeof question !== "string" || !question.trim() || question.length > MAX_QUESTION_LENGTH) return [];
    const ids = Array.isArray(itemIds) ? itemIds.slice(0, MAX_REPLIES) : [];
    return [{ question: question.trim(), itemIds: ids.filter((id) => history.some((h) => h.id === id)) }];
  });
}

export function askCasePatient(
  caseId: string,
  question: string,
  offTopicCount: number,
  earlier: EarlierQuestion[] = [],
): Promise<PatientResponse> {
  return inLayer("service", "patient.askCasePatient", async () => {
    const history = typeof caseId === "string" ? getDiagnoseCase(caseId)?.history : undefined;
    if (!history) return { ok: false, reason: "unknown-case" };
    if (typeof question !== "string" || !question.trim() || question.length > MAX_QUESTION_LENGTH) {
      return { ok: false, reason: "bad-question" };
    }
    const count = Number.isSafeInteger(offTopicCount) && offTopicCount > 0 ? offTopicCount : 0;
    const keywordResponse = (): PatientResponse => ({ ok: true, by: "keywords", replies: [askPatient(history, question, count)] });
    // Nothing to read (e.g. "???"): don't spend an LLM call on it.
    const asked = normalize(question);
    if (!asked) return keywordResponse();
    if (!llmReady()) {
      warnNoKey();
      return keywordResponse();
    }

    try {
      const before = checkEarlier(history, earlier);
      const onItsOwn = `${caseId}\n${asked}`;
      const inContext = `${onItsOwn}\n${JSON.stringify(before.map((e) => [normalize(e.question), e.itemIds]))}`;
      const answer =
        remembered.get(onItsOwn) ??
        remembered.get(inContext) ??
        (await callLLM({ system: matchingPrompt(history), user: matchingMessage(question.trim(), before), schema: matchingSchema(history) }));
      const replies = repliesFromMatch(history, answer, count);
      if (!replies) throw new LLMError("bad-answer", "The LLM picked a history item this case doesn't have.");
      remember(isFollowUp(question, answer) ? inContext : onItsOwn, answer);
      return { ok: true, by: "ai", replies };
    } catch (error) {
      const line = describeError(tagError("service", "patient.askCasePatient", error));
      console.warn(`AI patient unavailable (${llmFailureReason(error)}), using the keyword patient: ${line}`);
      return keywordResponse();
    }
  });
}
