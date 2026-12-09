"use client";

// The case picker on the landing page ("Today's intake", design C, SCRUM-24).
//
// Left: a sidebar to choose a mode (Diagnose or Manage) and, in Diagnose mode,
// checkbox filters. Right: intake cards, one per patient. Only the first few
// cards show until the student presses "See more". "Random patient" opens one
// case from the current filters, so a student can practice a station without
// knowing which diagnosis is behind it.
//
// Cards show only what a student needs to pick a patient: never the diagnosis.
// The filter rules themselves live in ./case-filters.ts (unit-tested).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { CaseSummary } from "@/services/cases";

import {
  NO_FILTERS,
  PREVIEW_COUNT,
  filterCases,
  filterGroups,
  hasFilters,
  shortPlace,
  toggleFilter,
  visibleCases,
  type FilterKey,
  type Filters,
} from "./case-filters";

type Mode = "diagnose" | "manage";

function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const options: { value: Mode; label: string }[] = [
    { value: "diagnose", label: "Diagnose" },
    { value: "manage", label: "Manage" },
  ];
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-xs tracking-wider text-slate-600">MODE</span>
      <div role="group" aria-label="Choose a mode" className="grid grid-cols-2 rounded-full border border-slate-300 bg-white p-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={mode === o.value}
            className={
              "min-h-11 rounded-full text-sm transition " +
              (mode === o.value ? "bg-teal-700 font-semibold text-white" : "font-medium text-slate-700 hover:text-slate-900")
            }
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function FilterSidebar({
  cases,
  filters,
  onToggle,
  onClear,
}: {
  cases: CaseSummary[];
  filters: Filters;
  onToggle: (key: FilterKey, value: string) => void;
  onClear: () => void;
}) {
  return (
    <>
      {filterGroups(cases).map((group) => (
        <fieldset key={group.key} className="flex flex-col gap-1">
          <legend className="mb-2 font-mono text-xs tracking-wider text-slate-600">{group.title.toUpperCase()}</legend>
          {group.options.map((o) => (
            <label key={o.value} className="flex min-h-8 cursor-pointer items-center justify-between gap-3 text-[15px] text-slate-900">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={filters[group.key].includes(o.value)}
                  onChange={() => onToggle(group.key, o.value)}
                  className="size-4 accent-teal-700"
                />
                {o.label}
              </span>
              <span className="font-mono text-xs text-slate-500">{o.count}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {hasFilters(filters) && (
        <button onClick={onClear} className="self-start text-sm font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-900">
          Clear filters
        </button>
      )}
    </>
  );
}

function IntakeCard({ c }: { c: CaseSummary }) {
  const real = c.origin === "real-record";
  return (
    <li>
      <Link
        href={`/diagnose/${c.id}`}
        className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-600 hover:shadow-md"
      >
        <span className="flex justify-between gap-2 font-mono text-xs text-slate-600">
          <span>INTAKE · {shortPlace(c.place).toUpperCase()}</span>
          <span className={real ? "text-emerald-700" : ""}>{real ? "REAL RECORD" : "SYNTHETIC"}</span>
        </span>
        <span className="text-sm font-semibold text-slate-700">{c.patientLine}</span>
        <h3 className="text-xl font-semibold leading-snug text-slate-900 group-hover:text-teal-800">
          <span aria-hidden="true">“</span>
          {c.title}
          <span aria-hidden="true">”</span>
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-slate-600">{c.blurb}</p>
        <span className="flex items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-3">
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs text-teal-900">{c.station}</span>
          <span className="text-sm font-semibold text-teal-700">Start →</span>
        </span>
      </Link>
    </li>
  );
}

function ManageCard() {
  return (
    <div className="flex max-w-xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6">
      <span className="flex justify-between gap-2 font-mono text-xs text-slate-600">
        <span>ICU · PREVIEW</span>
        <span className="text-emerald-700">REAL ICU DATA</span>
      </span>
      <h3 className="text-xl font-semibold text-slate-900">Treat septic shock, hour by hour</h3>
      <p className="text-sm leading-relaxed text-slate-600">
        Give fluids or vasopressors and watch the vitals respond. Each next hour is matched to what happened to similar real ICU
        patients.
      </p>
      <Link
        href="/case/sepsis"
        className="self-start rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
      >
        Start Manage mode →
      </Link>
    </div>
  );
}

export function CaseLibrary({ cases }: { cases: CaseSummary[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("diagnose");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [showAll, setShowAll] = useState(false);
  // Phones only: the filter list starts folded away so the patients come first.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const matching = filterCases(cases, filters);
  const shown = visibleCases(matching, showAll);
  const hidden = matching.length - shown.length;

  function randomCase() {
    if (matching.length === 0) return;
    const pick = matching[Math.floor(Math.random() * matching.length)];
    router.push(`/diagnose/${pick.id}`);
  }

  return (
    <div className="flex flex-wrap items-start gap-8">
      <aside aria-label="Choose a mode and filter cases" className="flex w-full flex-col gap-7 md:w-64 md:shrink-0">
        <ModeToggle mode={mode} onChange={setMode} />
        {mode === "diagnose" && (
          <>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              aria-expanded={filtersOpen}
              aria-controls="case-filters"
              className="min-h-11 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 md:hidden"
            >
              {filtersOpen ? "Hide filters" : "Filters"}
            </button>
            <div id="case-filters" className={(filtersOpen ? "flex" : "hidden") + " flex-col gap-7 md:flex"}>
              <FilterSidebar
                cases={cases}
                filters={filters}
                onToggle={(key, value) => setFilters(toggleFilter(filters, key, value))}
                onClear={() => setFilters(NO_FILTERS)}
              />
            </div>
          </>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 basis-[560px] flex-col gap-5">
        {mode === "manage" ? (
          <ManageCard />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                {matching.length} of {cases.length} patients match
              </p>
              <button
                onClick={randomCase}
                disabled={matching.length === 0}
                className="min-h-11 rounded-full border-2 border-teal-700 bg-white px-5 text-sm font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-40"
              >
                Random patient from these
              </button>
            </div>

            {matching.length === 0 ? (
              <p className="text-sm text-slate-600">No patients match these filters. Untick a box or clear the filters.</p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map((c) => (
                  <IntakeCard key={c.id} c={c} />
                ))}
              </ul>
            )}

            {matching.length > PREVIEW_COUNT && (
              <div className="flex flex-col items-center gap-2 pt-1">
                <span className="text-sm text-slate-600">
                  Showing {shown.length} of {matching.length} patients
                </span>
                <button
                  onClick={() => setShowAll(!showAll)}
                  aria-expanded={showAll}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-[15px] font-semibold text-slate-900 hover:border-slate-400"
                >
                  {showAll ? "Show fewer" : `See ${hidden} more patients`}
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={showAll ? "rotate-180" : ""}
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
