// Vital signs as cards: green when normal, red with LOW / HIGH when not.
// compact = the smaller version for the Work-up page.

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
    <dl aria-label="Vitals" className={compact ? "flex flex-wrap gap-1.5" : "grid grid-cols-2 gap-3 sm:grid-cols-3"}>
      {vitalReadings(values, bp).map((v) => {
        const tone = toneFor(v.status);
        return (
          <div key={v.key} className={`flex flex-col rounded-xl border ${compact ? "px-2.5 py-1" : "p-3"} ${tone.box}`}>
            <dt className="text-xs font-medium text-slate-600">{compact ? <abbr title={v.label} className="no-underline">{v.short}</abbr> : v.label}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-1.5">
              <span className={`${compact ? "text-base" : "text-2xl"} font-semibold tabular-nums ${tone.value}`}>{v.value}</span>
              <span className={compact ? "sr-only" : "text-xs text-slate-600"}>{v.unit}</span>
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
