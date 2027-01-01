// Vital signs as cards: green when normal, red with LOW / HIGH when not.
// compact = the smaller version for the Work-up sidebar.

import type { VitalKey } from "@/domain/diagnose/case-types";
import { vitalReadings } from "@/domain/diagnose/vitals-display";
import { toneFor } from "@/ui/vitals-tone";

export function VitalsPanel({
  values,
  bp,
  compact = false,
}: {
  values: Record<VitalKey, number>;
  bp?: { systolic: number; diastolic: number };
  compact?: boolean;
}) {
  return (
    <dl className={compact ? "grid grid-cols-2 gap-2" : "grid grid-cols-2 gap-3 sm:grid-cols-3"}>
      {vitalReadings(values, bp).map((v) => {
        const tone = toneFor(v.status);
        return (
          <div key={v.key} className={`flex flex-col rounded-xl border ${compact ? "px-3 py-2" : "p-3"} ${tone.box}`}>
            <dt className="text-xs font-medium text-slate-600">{v.label}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-1.5">
              <span className={`${compact ? "text-xl" : "text-2xl"} font-semibold tabular-nums ${tone.value}`}>{v.value}</span>
              <span className="text-xs text-slate-600">{v.unit}</span>
              {v.status !== "normal" && (
                <span className={`text-xs font-bold ${tone.flag}`}>{v.status === "low" ? "LOW" : "HIGH"}</span>
              )}
            </dd>
            {!compact && <dd className="text-[11px] text-slate-600">Normal {v.normal}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
