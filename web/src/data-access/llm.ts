// Data layer: the one place that talks to the LLM provider (Groq, picked in
// SCRUM-41). Server-side only: it reads GROQ_API_KEY, which must never get a
// NEXT_PUBLIC_ name. Set it in Vercel (Settings → Environment Variables, then
// redeploy) or in web/.env.local on your machine, never in the repo.

import { inLayer, LayerError } from "@/shared/layer-error";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
/** Groq usually answers in about half a second; past this, the caller should use its fallback. */
const TIMEOUT_MS = 5_000;

/** Why a call failed. Each one has a different fix, listed in ARCHITECTURE.md. */
export type LLMFailure =
  | "no-key" // GROQ_API_KEY isn't set in this deployment
  | "bad-key" // Groq refused the key (401 or 403)
  | "rate-limited" // over the free tier's requests or tokens (429)
  | "timeout" // no answer within TIMEOUT_MS
  | "network" // Groq couldn't be reached at all
  | "provider-down" // Groq's own error (5xx)
  | "bad-request" // Groq didn't accept what we sent, e.g. a model name that no longer exists
  | "bad-answer"; // Groq answered, but not with something we can use

export class LLMError extends Error {
  constructor(
    readonly reason: LLMFailure,
    message: string,
  ) {
    super(message);
    this.name = "LLMError";
  }
}

/** The reason behind an error from callLLM, or "unknown" if it is some other error. */
export function llmFailureReason(error: unknown): LLMFailure | "unknown" {
  // callLLM's errors arrive wrapped in a LayerError, which keeps the original as its cause.
  const original = error instanceof LayerError ? error.cause : error;
  return original instanceof LLMError ? original.reason : "unknown";
}

function apiKey(): string {
  return process.env.GROQ_API_KEY?.trim() ?? "";
}

/** True when this deployment has an API key. Without one, the app runs on its rule-based parts. */
export function llmReady(): boolean {
  return !!apiKey();
}

export type LLMRequest = {
  system: string;
  user: string;
  /** JSON schema the answer must follow. */
  schema: { name: string; schema: object };
};

/** Sends one request and returns the model's JSON answer, still unchecked. Any failure throws; llmFailureReason() says why. */
export function callLLM({ system, user, schema }: LLMRequest): Promise<unknown> {
  return inLayer("data", "llm.callLLM", async () => {
    const key = apiKey();
    if (!key) throw new LLMError("no-key", "GROQ_API_KEY is not set.");
    // Checked here because fetch quotes a header it can't send, key included, in its error message.
    if (!/^[\x21-\x7e]+$/.test(key)) {
      throw new LLMError("bad-key", "GROQ_API_KEY has a space, a line break or an unusual character in it.");
    }

    let response: Response;
    let body: { choices?: { message?: { content?: string } }[] } | null;
    try {
      response = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || DEFAULT_MODEL,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          temperature: 0,
          reasoning_effort: "low",
          response_format: { type: "json_schema", json_schema: { ...schema, strict: true } },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw refusal(response, key);
      body = await response.json();
    } catch (error) {
      if (error instanceof LLMError) throw error;
      if (error instanceof SyntaxError) throw new LLMError("bad-answer", "Groq's response wasn't JSON.");
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new LLMError("timeout", `Groq didn't answer within ${TIMEOUT_MS / 1000} seconds.`);
      }
      throw new LLMError("network", "Couldn't reach Groq.");
    }

    const content = body?.choices?.[0]?.message?.content;
    if (!content) throw new LLMError("bad-answer", "Groq sent an empty answer.");
    try {
      return JSON.parse(content) as unknown;
    } catch {
      throw new LLMError("bad-answer", "The model's answer wasn't JSON.");
    }
  });
}

/** Turns an error status into a reason. Messages go to the logs, so they never include the key. */
function refusal(response: Response, key: string): LLMError {
  const { status } = response;
  if (status === 401 || status === 403) {
    const hint = key.startsWith("gsk_") ? "" : ` It doesn't start with "gsk_", so it may not be a Groq key.`;
    return new LLMError("bad-key", `Groq refused the API key (${status}).${hint}`);
  }
  if (status === 429) {
    const wait = response.headers.get("retry-after");
    const hint = wait && /^\d+$/.test(wait) ? ` Try again in ${wait} seconds.` : "";
    return new LLMError("rate-limited", `Over Groq's rate limit (429).${hint}`);
  }
  if (status >= 500) return new LLMError("provider-down", `Groq had an error of its own (${status}).`);
  return new LLMError("bad-request", `Groq didn't accept the request (${status}). Check GROQ_MODEL.`);
}
