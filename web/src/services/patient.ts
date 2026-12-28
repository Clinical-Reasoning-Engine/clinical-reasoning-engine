// Service layer: the patient answers one history question. The AI patient
// understands the question when an LLM key is set; the keyword patient takes
// over when there is no key, or when the LLM is slow, down or rate limited.
//
// Anyone can call the server action behind this directly, so the input is
// treated as untrusted, and the reply is only ever text from the case file.

import { getDiagnoseCase } from "@/data-access/cases";
import { callLLM, LLMError, llmFailureReason, llmReady } from "@/data-access/llm";
import { matchingPrompt, matchingSchema, replyFromMatch } from "@/domain/diagnose/ai-patient";
import { askPatient, MAX_QUESTION_LENGTH, normalize, type PatientReply } from "@/domain/diagnose/history";
import { describeError, inLayer, tagError } from "@/shared/layer-error";

export type PatientResponse = { ok: true; reply: PatientReply } | { ok: false; reason: "unknown-case" | "bad-question" };

// What the LLM answered, by case and question, so a repeated question gets the
// same reply and doesn't use up the rate limit. Lives as long as the server instance.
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

export function askCasePatient(caseId: string, question: string, offTopicCount: number): Promise<PatientResponse> {
  return inLayer("service", "patient.askCasePatient", async () => {
    const history = typeof caseId === "string" ? getDiagnoseCase(caseId)?.history : undefined;
    if (!history) return { ok: false, reason: "unknown-case" };
    if (typeof question !== "string" || !question.trim() || question.length > MAX_QUESTION_LENGTH) {
      return { ok: false, reason: "bad-question" };
    }
    const count = Number.isSafeInteger(offTopicCount) && offTopicCount > 0 ? offTopicCount : 0;
    const keywordReply = () => askPatient(history, question, count);
    // Nothing to read (e.g. "???"): don't spend an LLM call on it.
    const asked = normalize(question);
    if (!asked) return { ok: true, reply: keywordReply() };
    if (!llmReady()) {
      warnNoKey();
      return { ok: true, reply: keywordReply() };
    }

    try {
      const key = `${caseId}\n${asked}`;
      const answer = remembered.has(key)
        ? remembered.get(key)
        : await callLLM({ system: matchingPrompt(history), user: question.trim(), schema: matchingSchema(history) });
      const reply = replyFromMatch(history, answer, count);
      if (!reply) throw new LLMError("bad-answer", "The LLM picked a history item this case doesn't have.");
      remember(key, answer);
      return { ok: true, reply };
    } catch (error) {
      const line = describeError(tagError("service", "patient.askCasePatient", error));
      console.warn(`AI patient unavailable (${llmFailureReason(error)}), using the keyword patient: ${line}`);
      return { ok: true, reply: keywordReply() };
    }
  });
}
