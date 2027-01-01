"use server";

// Server action for the history chat: the browser sends one question and gets
// the patient's replies. It runs on the server so the LLM key never reaches the
// browser. The work happens in the service layer (services/patient.ts).

import type { EarlierQuestion } from "@/domain/diagnose/attempt";
import { askCasePatient, type PatientResponse } from "@/services/patient";

export async function askThePatient(
  caseId: string,
  question: string,
  offTopicCount: number,
  earlier: EarlierQuestion[],
  idToken: string | null,
): Promise<PatientResponse> {
  return askCasePatient(caseId, question, offTopicCount, earlier, idToken);
}
