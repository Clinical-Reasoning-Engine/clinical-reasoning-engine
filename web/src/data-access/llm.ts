// Data layer: the one place that talks to the LLM provider (Groq, picked in
// SCRUM-41). Server-side only: it reads GROQ_API_KEY, which must never get a
// NEXT_PUBLIC_ name. Set it in Vercel (Settings → Environment Variables, then
// redeploy) or in web/.env.local on your machine, never in the repo.

import { inLayer } from "@/shared/layer-error";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
/** Groq usually answers in about half a second; past this, the caller should use its fallback. */
const TIMEOUT_MS = 5_000;

/** True when this deployment has an API key. Without one, the app runs on its rule-based parts. */
export function llmReady(): boolean {
  return !!process.env.GROQ_API_KEY;
}

export type LLMRequest = {
  system: string;
  user: string;
  /** JSON schema the answer must follow. */
  schema: { name: string; schema: object };
};

/** Sends one request and returns the model's JSON answer, still unchecked. Throws on any failure, rate limits included. */
export function callLLM({ system, user, schema }: LLMRequest): Promise<unknown> {
  return inLayer("data", "llm.callLLM", async () => {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("GROQ_API_KEY is not set.");
    const response = await fetch(GROQ_URL, {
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
    if (!response.ok) throw new Error(`Groq answered ${response.status}.`);
    const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const content = body.choices?.[0]?.message?.content;
    if (!content) throw new Error("Groq sent an empty answer.");
    return JSON.parse(content) as unknown;
  });
}
