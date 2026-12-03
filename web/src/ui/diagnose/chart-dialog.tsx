"use client";

// The patient's chart as a pop-up (MVP-2). The "Chart" button sits in the
// pinned header on every step of the case, so the student can check it any
// time without losing their place. Uses the browser's <dialog>, which handles
// focus and closes with Esc.

import { useRef } from "react";

import type { PatientChart } from "@/domain/diagnose/case-types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">{title}</h3>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1 text-sm text-slate-900">
      {items.map((i) => (
        <li key={i}>• {i}</li>
      ))}
    </ul>
  );
}

/** The chart without `gaps`: those are part of the answer key and stay on the server. */
export type VisibleChart = Omit<PatientChart, "gaps">;

export function ChartDialog({ chart, patientLine }: { chart: VisibleChart; patientLine: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        onClick={() => dialog.current?.showModal()}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800 hover:border-blue-500 hover:bg-blue-100"
        aria-haspopup="dialog"
      >
        Open chart
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="chart-title"
        onClick={(e) => {
          // A click on the dark backdrop (outside the panel) closes the chart.
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto border-l border-slate-200 bg-slate-50 p-0 text-slate-900 backdrop:bg-slate-900/40"
      >
        <div className="flex flex-col gap-5 p-5">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="chart-title" className="text-xl font-semibold text-slate-900">
                Patient chart
              </h2>
              <p className="text-sm text-slate-600">{patientLine}</p>
              <p className="text-xs text-slate-500">Last updated {chart.lastUpdated}</p>
            </div>
            <button
              onClick={() => dialog.current?.close()}
              className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:border-slate-400"
            >
              Close
            </button>
          </header>

          <Section title="Problem list">
            <List items={chart.problems} />
          </Section>
          <Section title="Medications">
            <List items={chart.medications} />
          </Section>
          <Section title="Allergies">
            <List items={chart.allergies} />
          </Section>
          <Section title="Immunizations">
            <List items={chart.immunizations} />
          </Section>
          <Section title="Recent visits">
            <ul className="flex flex-col gap-3 text-sm">
              {chart.visits.map((v) => (
                <li key={v.when + v.where} className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="font-medium text-slate-900">
                    {v.where} <span className="text-slate-500">· {v.when}</span>
                  </p>
                  <p className="text-slate-700">{v.note}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Past labs">
            <ul className="flex flex-col gap-1 text-sm text-slate-900">
              {chart.pastLabs.map((l) => (
                <li key={l.when + l.results}>
                  <span className="text-slate-500">{l.when}:</span> {l.results}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </dialog>
    </>
  );
}
