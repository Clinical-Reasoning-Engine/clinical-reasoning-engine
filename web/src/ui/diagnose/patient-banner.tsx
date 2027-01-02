// Who the patient is, why they're here and the chart button, at the top of every
// case page. The vitals are under Objective on the Work-up page.

import type { PortraitId } from "@/domain/diagnose/case-types";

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
  chart,
  portrait,
}: {
  name: string;
  patientLine: string;
  title: string;
  chart: VisibleChart;
  /** Cases without a portrait show the patient's initials. */
  portrait?: PortraitId;
}) {
  return (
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
  );
}
