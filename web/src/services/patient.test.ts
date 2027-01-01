// The AI patient with a stand-in for Groq: no network and no real key.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getDiagnoseCase } from "@/data-access/cases";
import { NOT_COVERED_REPLY } from "@/domain/diagnose/ai-patient";
import type { EarlierQuestion } from "@/domain/diagnose/attempt";
import { MAX_QUESTION_LENGTH, OFF_TOPIC_REPLIES } from "@/domain/diagnose/history";

const CASE = "chest-pressure-at-work";
const answerOf = (id: string) => getDiagnoseCase(CASE)!.history.find((h) => h.id === id)!.answer;

// Who is asking. Checking real tokens is tested in data-access/id-token.test.ts.
const checkAsker = vi.hoisted(() => vi.fn<(idToken: unknown) => Promise<string | null>>());
vi.mock("@/data-access/id-token", () => ({ checkAsker }));

const groq = vi.fn<typeof fetch>();
const groqAnswers = (meaning: string | null, ids: string[]) =>
  groq.mockImplementation(async (_url, init) => {
    const { question } = JSON.parse(JSON.parse(init!.body as string).messages[1].content);
    return Response.json({ choices: [{ message: { content: JSON.stringify({ meaning: meaning ?? question, ids }) } }] });
  });
/** Groq understands the question as it is. */
const groqPicks = (...ids: string[]) => groqAnswers(null, ids);
/** What the student's side of the last request said. */
const sent = () => JSON.parse(JSON.parse(groq.mock.lastCall![1]!.body as string).messages[1].content);

const logged = () => vi.mocked(console.warn).mock.calls.map(([line]) => line);

// A fresh copy of the service for each test, so remembered answers don't carry over.
let askCasePatient: typeof import("./patient").askCasePatient;

async function repliesTo(question: string, offTopicCount = 0, earlier: EarlierQuestion[] = []) {
  const response = await askCasePatient(CASE, question, offTopicCount, earlier);
  if (!response.ok) throw new Error(response.reason);
  return response.replies;
}

/** For questions that get a single reply. */
async function replyTo(question: string, offTopicCount = 0) {
  const replies = await repliesTo(question, offTopicCount);
  expect(replies).toHaveLength(1);
  return replies[0];
}

beforeEach(async () => {
  vi.stubEnv("GROQ_API_KEY", "test-key");
  vi.stubEnv("GROQ_MODEL", "");
  vi.stubGlobal("fetch", groq);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  groq.mockReset();
  checkAsker.mockReset().mockResolvedValue("student-1");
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
    expect(messages[1].role).toBe("user");
    expect(sent()).toEqual({ earlier: [], question: "Any cardiac history?" });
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

describe("what reaches the browser", () => {
  it("leaves out why a question matters, from both patients", async () => {
    groqPicks("legs");
    for (const key of ["test-key", ""]) {
      vi.stubEnv("GROQ_API_KEY", key);
      const sentBack = JSON.stringify(await askCasePatient(CASE, "Any leg swelling?", 0));
      expect(sentBack).toContain("No swelling in my legs.");
      expect(sentBack).not.toContain("pulmonary embolism");
    }
  });
});

describe("who answered", () => {
  it("is part of the response, so the chat can say when the AI isn't available", async () => {
    groqPicks("pmh");
    expect(await askCasePatient(CASE, "Any cardiac history?", 0)).toMatchObject({ ok: true, by: "ai" });
    groq.mockImplementation(async () => new Response("slow down", { status: 429 }));
    expect(await askCasePatient(CASE, "Do you smoke?", 0)).toMatchObject({ ok: true, by: "keywords" });
  });
});

describe("sharing the free tier", () => {
  it("doesn't send a question to the LLM for someone who isn't signed in", async () => {
    checkAsker.mockResolvedValue(null);
    expect(await askCasePatient(CASE, "Do you smoke?", 0, [], "made-up token")).toMatchObject({ by: "keywords", why: "signed-out" });
    expect(checkAsker).toHaveBeenCalledWith("made-up token");
    expect(groq).not.toHaveBeenCalled();
  });

  it("gives a student the keyword patient after 8 new questions in a minute, without affecting others", async () => {
    groqPicks("pmh");
    for (let i = 0; i < 8; i++) expect(await askCasePatient(CASE, `Question ${i}?`, 0)).toMatchObject({ by: "ai" });
    expect(await askCasePatient(CASE, "Do you smoke?", 0)).toMatchObject({ by: "keywords", why: "too-many" });
    // A remembered question is free.
    expect(await askCasePatient(CASE, "Question 1?", 0)).toMatchObject({ by: "ai" });
    expect(groq).toHaveBeenCalledTimes(8);
    checkAsker.mockResolvedValue("student-2");
    expect(await askCasePatient(CASE, "Do you smoke?", 0)).toMatchObject({ by: "ai" });
  });
});

describe("a question about several things", () => {
  it("gets an answer to each part", async () => {
    groqPicks("smoking", "alcohol");
    expect((await repliesTo("Do you smoke or drink?")).map((r) => r.text)).toEqual([answerOf("smoking"), answerOf("alcohol")]);
  });
});

describe("follow-up questions", () => {
  const smoking = { question: "Do you smoke?", itemIds: ["smoking"] };
  const alcohol = { question: "Do you drink?", itemIds: ["alcohol"] };

  it("sends the last two questions along", async () => {
    groqAnswers("How much do you drink?", ["alcohol"]);
    await repliesTo("How much?", 0, [{ question: "Any allergies?", itemIds: ["allergies"] }, smoking, alcohol]);
    expect(sent()).toEqual({
      earlier: [
        { question: "Do you smoke?", ids: ["smoking"] },
        { question: "Do you drink?", ids: ["alcohol"] },
      ],
      question: "How much?",
    });
  });

  it("remembers a follow-up only for the same conversation", async () => {
    groqAnswers("How much do you smoke?", ["smoking"]);
    await repliesTo("How much?", 0, [smoking]);
    await repliesTo("how much", 0, [smoking]);
    expect(groq).toHaveBeenCalledTimes(1);
    groqAnswers("How much do you drink?", ["alcohol"]);
    expect((await repliesTo("How much?", 0, [alcohol]))[0].text).toBe(answerOf("alcohol"));
  });

  it("remembers a question that stands on its own for every conversation", async () => {
    groqPicks("pmh");
    await repliesTo("Any cardiac history?", 0, [smoking]);
    await repliesTo("Any cardiac history?", 0, [alcohol]);
    expect(groq).toHaveBeenCalledTimes(1);
  });

  it("drops earlier questions that are malformed, too long or name items the case doesn't have", async () => {
    groqPicks("pmh");
    const made = [{ question: "x".repeat(MAX_QUESTION_LENGTH + 1), itemIds: [] }, { question: " Hi ", itemIds: ["made-up", 5, "smoking"] }];
    await repliesTo("Any cardiac history?", 0, made as EarlierQuestion[]);
    expect(sent().earlier).toEqual([{ question: "Hi", ids: ["smoking"] }]);
    for (const [i, bad] of ["Hi", null, 5, [null, 7], [{}, { question: 3 }]].entries()) {
      await repliesTo(`Question ${i}?`, 0, bad as unknown as EarlierQuestion[]);
      expect(sent().earlier).toEqual([]);
    }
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
