// Why a Groq call failed, with a stand-in for Groq: no network and no real key.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { describeError } from "@/shared/layer-error";

import { callLLM, llmFailureReason, llmReady, type LLMFailure } from "./llm";

const KEY = "gsk_not-a-real-key";
const REQUEST = { system: "rules", user: "question", schema: { name: "answer", schema: {} } };

const groq = vi.fn<typeof fetch>();
const status = (code: number, headers?: HeadersInit) => async () => new Response("details we don't log", { status: code, headers });
const answers = (body: unknown) => async () => Response.json(body);

async function failure() {
  const error = await callLLM(REQUEST).then(
    () => expect.fail("callLLM should have thrown"),
    (e: unknown) => e,
  );
  return { reason: llmFailureReason(error), line: describeError(error) };
}

beforeEach(() => {
  vi.stubEnv("GROQ_API_KEY", KEY);
  vi.stubGlobal("fetch", groq);
  groq.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("callLLM", () => {
  it("returns the model's JSON answer", async () => {
    groq.mockImplementation(answers({ choices: [{ message: { content: '{"id":"pmh"}' } }] }));
    expect(await callLLM(REQUEST)).toEqual({ id: "pmh" });
  });

  it.each<[string, LLMFailure, () => Promise<Response>]>([
    ["a refused key (401)", "bad-key", status(401)],
    ["a key without permission (403)", "bad-key", status(403)],
    ["a rate limit (429)", "rate-limited", status(429)],
    ["a Groq outage (503)", "provider-down", status(503)],
    ["an unknown model (404)", "bad-request", status(404)],
    ["a request Groq doesn't accept (400)", "bad-request", status(400)],
    ["no answer in time", "timeout", async () => Promise.reject(new DOMException("timed out", "TimeoutError"))],
    ["no connection", "network", async () => Promise.reject(new TypeError("fetch failed"))],
    ["a response that isn't JSON", "bad-answer", async () => new Response("<html>")],
    ["a null response", "bad-answer", answers(null)],
    ["an empty answer", "bad-answer", answers({ choices: [] })],
    ["a model answer that isn't JSON", "bad-answer", answers({ choices: [{ message: { content: "pmh" } }] })],
  ])("tells %s apart as %s", async (_what, reason, respond) => {
    groq.mockImplementation(respond);
    const failed = await failure();
    expect(failed.reason).toBe(reason);
    expect(failed.line).toMatch(/^\[data\] llm\.callLLM: /);
    expect(failed.line).not.toContain(KEY);
  });

  it("says how long to wait when Groq does", async () => {
    groq.mockImplementation(status(429, { "retry-after": "42" }));
    expect((await failure()).line).toContain("Try again in 42 seconds.");
  });
});

describe("the API key", () => {
  it.each(["", "   "])("counts as missing when it is %j", async (key) => {
    vi.stubEnv("GROQ_API_KEY", key);
    expect(llmReady()).toBe(false);
    expect((await failure()).reason).toBe("no-key");
    expect(groq).not.toHaveBeenCalled();
  });

  it("still works with a stray space or line break around it", async () => {
    vi.stubEnv("GROQ_API_KEY", ` ${KEY}\n`);
    groq.mockImplementation(answers({ choices: [{ message: { content: "{}" } }] }));
    await callLLM(REQUEST);
    expect(groq.mock.calls[0][1]?.headers).toMatchObject({ Authorization: `Bearer ${KEY}` });
  });

  it.each(["gsk_two\nlines", "gsk_a space", "gsk_smart”quote"])("is never sent or logged when it is garbled: %j", async (key) => {
    vi.stubEnv("GROQ_API_KEY", key);
    const failed = await failure();
    expect(failed.reason).toBe("bad-key");
    expect(failed.line).not.toContain("gsk_");
    expect(groq).not.toHaveBeenCalled();
  });

  it("gets a hint in the log when it doesn't look like a Groq key, without showing it", async () => {
    vi.stubEnv("GROQ_API_KEY", "xai-something");
    groq.mockImplementation(status(401));
    const { line } = await failure();
    expect(line).toContain("may not be a Groq key");
    expect(line).not.toContain("xai-something");
  });
});
