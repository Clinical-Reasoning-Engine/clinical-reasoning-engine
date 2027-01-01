// The strip pinned to the top of every case step, like the patient banner in
// a hospital record: who the patient is, why they're here, the chart button
// right beside their name, and their vitals, so the student never has to
// scroll back to check them. Vitals are green when normal, red when not.

import type { PortraitId, VitalKey } from "@/domain/diagnose/case-types";
import { vitalReadings } from "@/domain/diagnose/vitals-display";
import { toneFor } from "@/ui/vitals-tone";

import { Portrait } from "./portrait";
import { ChartDialog, type VisibleChart } from "./chart-dialog";

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase())
    .slice(0, 2)
    .join("");
}

export function PatientBanner({
  name,
  patientLine,
  title,
  vitals,
  bp,
  chart,
  portrait,
}: {
  name: string;
  patientLine: string;
  title: string;
  vitals: Record<VitalKey, number>;
  bp?: { systolic: number; diastolic: number };
  chart: VisibleChart;
  /** Cases without a portrait show the patient's initials. */
  portrait?: PortraitId;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex min-w-0 items-center gap-3">
        {portrait ? (
          <Portrait id={portrait} className="size-11 shrink-0 rounded-full ring-1 ring-blue-200" />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-semibold text-blue-800 ring-1 ring-blue-200"
          >
            {initials(name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">
            {name} <span className="font-normal text-slate-600">· {patientLine}</span>
          </p>
          <p className="truncate text-sm text-slate-600">{title}</p>
        </div>
        {/* The chart goes to the browser without its deliberate gaps (answer key). */}
        <ChartDialog chart={chart} patientLine={`${name} · ${patientLine}`} />
      </div>
      <ul className="flex flex-wrap gap-1.5" aria-label="Vitals">
        {vitalReadings(vitals, bp).map((v) => {
          const tone = toneFor(v.status);
          return (
            <li
              key={v.key}
              title={`${v.label}: ${v.value} ${v.unit} (normal ${v.normal})`}
              className={`flex items-baseline gap-1 rounded-lg border px-2.5 py-1 text-sm ${tone.box}`}
            >
              <span className="text-xs font-medium text-slate-600">{v.short}</span>
              <span className={`font-semibold tabular-nums ${tone.value}`}>{v.value}</span>
              {v.status !== "normal" && (
                <span className={`text-xs font-bold ${tone.flag}`}>
                  <span aria-hidden="true">{v.status === "high" ? "↑" : "↓"}</span>
                  <span className="sr-only">{v.status}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
