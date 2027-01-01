// Checks on the server who is asking. The browser sends the ID token that
// Firebase gave it at sign-in. Google signs every token, so checking the
// signature against Google's public keys shows it is real without any secret of
// ours. The checks follow Firebase's guide, "Verify ID tokens using a
// third-party JWT library".

import { createRemoteJWKSet, jwtVerify } from "jose";

import { firebaseConfig } from "./firebase";

// Downloaded on first use, then remembered.
const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

/**
 * The student's Firebase user id, or null if the token is missing, expired or
 * not ours. Where Firebase isn't set up (CI, a fresh clone) everyone is "guest".
 */
export async function checkAsker(idToken: unknown): Promise<string | null> {
  if (!firebaseConfig) return "guest";
  if (typeof idToken !== "string" || !idToken) return null;
  const { projectId } = firebaseConfig;
  try {
    const { payload } = await jwtVerify(idToken, googleKeys, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["sub", "exp"],
    });
    // Only Google accounts: other ways in could let a script make accounts freely.
    const provider = (payload.firebase as { sign_in_provider?: string } | undefined)?.sign_in_provider;
    return provider === "google.com" && payload.sub ? payload.sub : null;
  } catch (error) {
    // The reason only, never the token.
    console.warn(`Sign-in check failed: ${(error as { code?: string }).code ?? "couldn't get Google's keys"}`);
    return null;
  }
}
