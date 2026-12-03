"use server";

// Server action for the Results page: the browser sends its attempt (kept in
// sessionStorage) and gets back the graded result. The work happens in the
// service layer (services/grading.ts), so the answer key stays on the server.

import { gradeSubmittedAttempt, type GradeResponse } from "@/services/grading";

export type { GradeResponse };

export async function gradeMyAttempt(caseId: string, attemptJson: string): Promise<GradeResponse> {
  return gradeSubmittedAttempt(caseId, attemptJson);
}
