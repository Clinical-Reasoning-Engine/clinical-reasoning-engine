// UI layer: colors for a vital sign. Green when normal, red when low or high.
// Nothing in between (no orange), so abnormal values stand out.

import type { VitalStatus } from "@/domain/vitals";

export const VITAL_TONE: Record<"normal" | "abnormal", { box: string; value: string; flag: string }> = {
  normal: { box: "border-emerald-200 bg-emerald-50", value: "text-emerald-800", flag: "text-emerald-700" },
  abnormal: { box: "border-red-200 bg-red-50", value: "text-red-700", flag: "text-red-700" },
};

export function toneFor(status: VitalStatus) {
  return VITAL_TONE[status === "normal" ? "normal" : "abnormal"];
}
