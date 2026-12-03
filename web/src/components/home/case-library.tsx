"use client";

// The case list on the landing page, with filters by body system. Shows only
// what a student needs to pick a case: never the diagnosis.

import Link from "next/link";
import { useState } from "react";

import type { CaseSummary } from "@/lib/diagnose/cases";
import { CASE_SYSTEMS, type CaseSystem } from "@/lib/diagnose/case-types";

const SYSTEM_TONE: Record<CaseSystem, string> = {
  Gastrointestinal: "bg-amber-50 text-amber-800 ring-amber-200",
  Endocrine: "bg-violet-50 text-violet-800 ring-violet-200",
  "Infectious disease": "bg-cyan-50 text-cyan-800 ring-cyan-200",
  Respiratory: "bg-sky-50 text-sky-800 ring-sky-200",
  Cardiovascular: "bg-rose-50 text-rose-800 ring-rose-200",
  Reproductive: "bg-pink-50 text-pink-800 ring-pink-200",
};

/** Systems that have at least one case, in the standard order. */
export function systemsWithCases(cases: CaseSummary[]): CaseSystem[] {
  return CASE_SYSTEMS.filter((s) => cases.some((c) => c.system === s));
}

export function CaseLibrary({ cases }: { cases: CaseSummary[] }) {
  const [filter, setFilter] = useState<CaseSystem | "all">("all");
  const systems = systemsWithCases(cases);
  const shown = filter === "all" ? cases : cases.filter((c) => c.system === filter);

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Filter cases by body system" className="flex flex-wrap gap-2">
        {(["all", ...systems] as const).map((s) => {
          const count = s === "all" ? cases.length : cases.filter((c) => c.system === s).length;
          const active = filter === s;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              aria-pressed={active}
              className={
                "rounded-full px-3.5 py-1.5 text-sm ring-1 transition " +
                (active ? "bg-blue-600 font-semibold text-white ring-blue-600" : "bg-white text-slate-700 ring-slate-300 hover:ring-slate-400")
              }
            >
              {s === "all" ? "All cases" : s} <span className={active ? "text-blue-100" : "text-slate-400"}>{count}</span>
            </button>
          );
        })}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.id}>
            <Link
              href={`/diagnose/${c.id}`}
              className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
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
    </div>
  );
}
