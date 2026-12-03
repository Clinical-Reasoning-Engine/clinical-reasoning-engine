// Service layer: save and list a student's graded attempts (browser side).

import { listAttemptRecords, saveAttemptRecord } from "@/data-access/attempt-store";
import type { Attempt } from "@/domain/diagnose/attempt";
import { buildAttemptRecord, type AttemptRecord } from "@/domain/diagnose/attempt-record";
import type { GradeResult } from "@/domain/diagnose/grade";
import { inLayer } from "@/shared/layer-error";

export type { AttemptRecord };

export function saveGradedAttempt(uid: string, result: GradeResult, attempt: Attempt, caseTitle: string): Promise<void> {
  return inLayer("service", "attempts.saveGraded", () => saveAttemptRecord(uid, buildAttemptRecord(result, attempt, caseTitle)));
}

export function listMyAttempts(uid: string): Promise<AttemptRecord[]> {
  return inLayer("service", "attempts.listMine", () => listAttemptRecords(uid));
}
