// Service layer: the Manage-mode sepsis case (kNN trajectory tree and the
// team-written story around it).

import sepsisCaseJson from "@/data-access/cases/real-record/sepsis-case.json";
import type { CaseData } from "@/domain/manage/sim";

export * from "@/data-access/cases/real-record/content";

export const sepsisManageCase = sepsisCaseJson as unknown as CaseData;
