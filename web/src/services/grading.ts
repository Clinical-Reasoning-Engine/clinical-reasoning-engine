// Service layer: grade a submitted attempt. Called by the Results page's
// server action, so the answer key never leaves the server.
//
// Anyone can call a Server Function directly, so the input is treated as
// untrusted: parseAttempt() checks every field, and an attempt with no
// submission is refused. (A student could still fake a submission to see the
// answer early; for a practice tool that's acceptable.)

import { getDiagnoseCase } from "@/data-access/cases";
import { parseAttempt } from "@/domain/diagnose/attempt";
import { gradeAttempt, type GradeResult } from "@/domain/diagnose/grade";
import { inLayer } from "@/shared/layer-error";

export type GradeResponse = { ok: true; result: GradeResult } | { ok: false; reason: "unknown-case" | "not-submitted" };

const MAX_ATTEMPT_BYTES = 200_000;

export function gradeSubmittedAttempt(caseId: string, attemptJson: string): Promise<GradeResponse> {
  return inLayer("service", "grading.gradeSubmittedAttempt", async () => {
    const diagnoseCase = getDiagnoseCase(caseId);
    if (!diagnoseCase) return { ok: false, reason: "unknown-case" };
    const tooBig = typeof attemptJson !== "string" || attemptJson.length > MAX_ATTEMPT_BYTES;
    const attempt = parseAttempt(tooBig ? null : attemptJson, caseId);
    if (!attempt.submission) return { ok: false, reason: "not-submitted" };
    const result = await inLayer("domain", "grade.gradeAttempt", () => gradeAttempt(diagnoseCase, attempt));
    return { ok: true, result };
  });
}
