"use client";

// The case list on the landing page. Filter by station (the presenting
// complaint, like an OSCE station) and by body system; both filters combine.
// "Random case" opens one case from the current selection, so a student can
// practice a station without knowing which diagnosis is behind it.
// Shows only what a student needs to pick a case: never the diagnosis.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CASE_STATIONS, CASE_SYSTEMS, type CaseStation, type CaseSystem } from "@/domain/diagnose/case-types";
import type { CaseSummary } from "@/services/cases";

const SYSTEM_TONE: Record<CaseSystem, string> = {
  Gastrointestinal: "bg-amber-50 text-amber-800 ring-amber-200",
  Endocrine: "bg-violet-50 text-violet-800 ring-violet-200",
  "Infectious disease": "bg-cyan-50 text-cyan-800 ring-cyan-200",
  Respiratory: "bg-sky-50 text-sky-800 ring-sky-200",
  Cardiovascular: "bg-rose-50 text-rose-800 ring-rose-200",
  Neurology: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  Reproductive: "bg-pink-50 text-pink-800 ring-pink-200",
};

/** Systems that have at least one case, in the standard order. */
export function systemsWithCases(cases: CaseSummary[]): CaseSystem[] {
  return CASE_SYSTEMS.filter((s) => cases.some((c) => c.system === s));
}

/** Stations that have at least one case, in the standard order. */
export function stationsWithCases(cases: CaseSummary[]): CaseStation[] {
  return CASE_STATIONS.filter((s) => cases.some((c) => c.station === s));
}

/** Cases matching both filters ("all" matches everything). */
export function filterCases(cases: CaseSummary[], station: CaseStation | "all", system: CaseSystem | "all"): CaseSummary[] {
  return cases.filter((c) => (station === "all" || c.station === station) && (system === "all" || c.system === system));
}

function Chip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={
        "rounded-full px-3.5 py-1.5 text-sm ring-1 transition " +
        (active ? "bg-blue-600 font-semibold text-white ring-blue-600" : "bg-white text-slate-700 ring-slate-300 hover:ring-slate-400")
      }
    >
      {label} <span className={active ? "text-blue-100" : "text-slate-400"}>{count}</span>
    </button>
  );
}

export function CaseLibrary({ cases }: { cases: CaseSummary[] }) {
  const router = useRouter();
  const [station, setStation] = useState<CaseStation | "all">("all");
  const [system, setSystem] = useState<CaseSystem | "all">("all");
  const shown = filterCases(cases, station, system);

  function randomCase() {
    if (shown.length === 0) return;
    const pick = shown[Math.floor(Math.random() * shown.length)];
    router.push(`/diagnose/${pick.id}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-slate-700">Station (presenting complaint)</h3>
        <div role="group" aria-label="Filter cases by station" className="flex flex-wrap gap-2">
          <Chip label="All stations" count={cases.length} active={station === "all"} onClick={() => setStation("all")} />
          {stationsWithCases(cases).map((s) => (
            <Chip key={s} label={s} count={cases.filter((c) => c.station === s).length} active={station === s} onClick={() => setStation(s)} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-slate-700">Body system</h3>
        <div role="group" aria-label="Filter cases by body system" className="flex flex-wrap gap-2">
          <Chip label="All systems" count={cases.length} active={system === "all"} onClick={() => setSystem("all")} />
          {systemsWithCases(cases).map((s) => (
            <Chip key={s} label={s} count={cases.filter((c) => c.system === s).length} active={system === s} onClick={() => setSystem(s)} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">OSCE-style practice:</span> pick a station and open a random case, so you don&apos;t
          know the diagnosis going in.
        </p>
        <button
          onClick={randomCase}
          disabled={shown.length === 0}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-40"
        >
          Random case{station === "all" ? "" : `: ${station}`}
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-slate-600">No cases match both filters yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.id}>
              <Link
                href={`/diagnose/${c.id}`}
                className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                  <span className="rounded-full bg-slate-900 px-2 py-0.5 text-white">{c.station}</span>
                  <span className={`rounded-full px-2 py-0.5 ring-1 ${SYSTEM_TONE[c.system]}`}>{c.system}</span>
                  <span
                    className={
                      "rounded-full px-2 py-0.5 ring-1 " +
                      (c.origin === "real-record" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200")
                    }
                  >
                    {c.origin === "real-record" ? "Real record" : "Synthetic"}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700">{c.title}</h3>
                  <p className="text-sm text-slate-500">
                    {c.patientLine} · {c.place}
                  </p>
                </div>
                <p className="flex-1 text-sm text-slate-700">{c.blurb}</p>
                <span className="text-sm font-semibold text-blue-700">Start case →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
