// The AI patient with a stand-in for Groq: no network and no real key.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getDiagnoseCase } from "@/data-access/cases";
import { NOT_COVERED_REPLY } from "@/domain/diagnose/ai-patient";
import { MAX_QUESTION_LENGTH, OFF_TOPIC_REPLIES } from "@/domain/diagnose/history";

const CASE = "chest-pressure-at-work";
const answerOf = (id: string) => getDiagnoseCase(CASE)!.history.find((h) => h.id === id)!.answer;

const groq = vi.fn<typeof fetch>();
const groqPicks = (id: string) => groq.mockImplementation(async () => Response.json({ choices: [{ message: { content: JSON.stringify({ id }) } }] }));

const logged = () => vi.mocked(console.warn).mock.calls.map(([line]) => line);

// A fresh copy of the service for each test, so remembered answers don't carry over.
let askCasePatient: typeof import("./patient").askCasePatient;

async function replyTo(question: string, offTopicCount = 0) {
  const response = await askCasePatient(CASE, question, offTopicCount);
  if (!response.ok) throw new Error(response.reason);
  return response.reply;
}

beforeEach(async () => {
  vi.stubEnv("GROQ_API_KEY", "test-key");
  vi.stubEnv("GROQ_MODEL", "");
  vi.stubGlobal("fetch", groq);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  groq.mockReset();
  vi.resetModules();
  ({ askCasePatient } = await import("./patient"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the AI patient", () => {
  it("understands a question the keyword patient doesn't, and answers from the case", async () => {
    groqPicks("pmh");
    expect(await replyTo("Any cardiac history?")).toMatchObject({ matched: true, item: { id: "pmh" }, text: answerOf("pmh") });
  });

  it("sends the key as a header and the question on its own, never mixed into the rules", async () => {
    groqPicks("pmh");
    await replyTo("Any cardiac history?");
    const [url, init] = groq.mock.calls[0];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer test-key" });
    const { messages } = JSON.parse(init!.body as string);
    expect(messages[1]).toEqual({ role: "user", content: "Any cardiac history?" });
    expect(messages[0].content).not.toContain("Any cardiac history?");
  });

  it("asks the LLM once for the same question, even when typed differently", async () => {
    groqPicks("pmh");
    const first = await replyTo("Any cardiac history?");
    expect(await replyTo("  any CARDIAC history ")).toEqual(first);
    expect(groq).toHaveBeenCalledTimes(1);
  });

  it("still alternates off-topic replies for a remembered question", async () => {
    groqPicks("off_topic");
    expect((await replyTo("Tell me a joke", 0)).text).toBe(OFF_TOPIC_REPLIES[0]);
    expect((await replyTo("Tell me a joke", 1)).text).toBe(OFF_TOPIC_REPLIES[1]);
  });

  it("says it isn't sure when the case doesn't cover a fair question", async () => {
    groqPicks("not_covered");
    expect(await replyTo("Any trouble hearing?")).toEqual({ matched: false, speaker: "Patient", text: NOT_COVERED_REPLY });
  });
});

describe("the keyword patient takes over", () => {
  it("when there is no key, without calling the LLM", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    expect(await replyTo("Do you smoke?")).toMatchObject({ item: { id: "smoking" } });
    await replyTo("Any allergies?");
    expect(groq).not.toHaveBeenCalled();
    // Logged once, not for every question.
    expect(logged()).toEqual([expect.stringContaining("AI patient unavailable (no-key)")]);
  });

  it.each<[string, string, () => void]>([
    ["refuses the key", "bad-key", () => groq.mockImplementation(async () => new Response("no", { status: 401 }))],
    ["is rate limited", "rate-limited", () => groq.mockImplementation(async () => new Response("slow down", { status: 429 }))],
    ["can't be reached", "network", () => groq.mockRejectedValue(new TypeError("fetch failed"))],
    ["sends something that isn't JSON", "bad-answer", () => groq.mockImplementation(async () => Response.json({ choices: [{ message: { content: "pmh" } }] }))],
    ["sends nothing", "bad-answer", () => groq.mockImplementation(async () => Response.json({}))],
    ["picks an item the case doesn't have", "bad-answer", () => groqPicks("made-up")],
  ])("when the LLM %s, logs why (%s), and tries the LLM again next time", async (_what, reason, breakGroq) => {
    breakGroq();
    expect(await replyTo("Do you smoke?")).toMatchObject({ item: { id: "smoking" } });
    expect(logged()).toEqual([expect.stringContaining(`AI patient unavailable (${reason}), using the keyword patient: [`)]);
    groqPicks("pmh");
    expect(await replyTo("Do you smoke?")).toMatchObject({ item: { id: "pmh" } });
  });
});

describe("untrusted input", () => {
  it("refuses an unknown case and a bad question, without calling the LLM", async () => {
    expect(await askCasePatient("no-such-case", "Hi", 0)).toEqual({ ok: false, reason: "unknown-case" });
    expect(await askCasePatient("constructor", "Hi", 0)).toEqual({ ok: false, reason: "unknown-case" });
    for (const bad of ["", "   ", "x".repeat(MAX_QUESTION_LENGTH + 1), 5, null, { a: 1 }]) {
      expect(await askCasePatient(CASE, bad as string, 0)).toEqual({ ok: false, reason: "bad-question" });
    }
    expect(groq).not.toHaveBeenCalled();
  });

  it("ignores a made-up off-topic count", async () => {
    groqPicks("off_topic");
    for (const count of [-1, 1.5, NaN, "1"]) expect((await replyTo("Tell me a joke", count as number)).text).toBe(OFF_TOPIC_REPLIES[0]);
  });
});
