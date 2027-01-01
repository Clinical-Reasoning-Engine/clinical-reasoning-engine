// Real signatures made with a throwaway key, which stands in for Google's. No network.
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const PROJECT = "test-project";
const google = await generateKeyPair("RS256");
const someoneElse = await generateKeyPair("RS256");

async function token({ key = google.privateKey, project = PROJECT, provider = "google.com", expires = "1h", sub = "student-1" } = {}) {
  return new SignJWT({ firebase: { sign_in_provider: provider } })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(`https://securetoken.google.com/${project}`)
    .setAudience(project)
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(expires)
    .sign(key);
}

let checkAsker: typeof import("./id-token").checkAsker;

beforeEach(async () => {
  for (const name of ["API_KEY", "AUTH_DOMAIN", "APP_ID"]) vi.stubEnv(`NEXT_PUBLIC_FIREBASE_${name}`, "x");
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", PROJECT);
  const jwk = { ...(await exportJWK(google.publicKey)), kid: "k1", alg: "RS256" };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ keys: [jwk] })));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.resetModules();
  ({ checkAsker } = await import("./id-token"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("accepts a token Google signed for our project", async () => {
  expect(await checkAsker(await token())).toBe("student-1");
});

it.each<[string, () => unknown]>([
  ["missing", () => null],
  ["not a token", () => "hello"],
  ["signed by someone else", () => token({ key: someoneElse.privateKey })],
  ["for another project", () => token({ project: "other-project" })],
  ["expired", () => token({ expires: "-1h" })],
  ["from another kind of sign-in", () => token({ provider: "anonymous" })],
])("refuses a token that is %s", async (_what, make) => {
  expect(await checkAsker(await make())).toBeNull();
});

it("refuses when Google's keys can't be fetched, without logging the token", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
  const t = await token();
  expect(await checkAsker(t)).toBeNull();
  expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain(t);
});

it("treats everyone as a guest where Firebase isn't set up", async () => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "");
  vi.resetModules();
  const { checkAsker } = await import("./id-token");
  expect(await checkAsker(null)).toBe("guest");
});
