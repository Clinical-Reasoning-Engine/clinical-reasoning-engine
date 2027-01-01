"use client";

// The physical exam (SCRUM-48). Pick a part of the body on the figure, then
// what to do there; the finding shows up underneath. The buttons are real
// buttons laid over a drawing, so they work with a keyboard too.

import { useState } from "react";

import { examine } from "@/domain/diagnose/attempt";
import type { ExamRegion } from "@/domain/diagnose/case-types";
import type { VisibleExamItem } from "@/services/cases";

import { useAttempt } from "./attempt-provider";

/** Where each button sits on the figure, in percent from the left and top. */
const SPOTS: Record<ExamRegion, { left: number; top: number }> = {
  Overall: { left: 50, top: 7 },
  Neck: { left: 50, top: 20 },
  Heart: { left: 72, top: 30 },
  Lungs: { left: 27, top: 30 },
  "Chest wall": { left: 50, top: 40 },
  Belly: { left: 50, top: 52 },
  "Arms & legs": { left: 50, top: 76 },
};

function Figure() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 360" className="h-full w-full">
      <g fill="#dbeafe" stroke="#93c5fd" strokeWidth="2" strokeLinejoin="round">
        <circle cx="100" cy="32" r="23" />
        <path d="M89 53h22v13c13 5 27 7 36 13 8 6 10 16 12 29l13 72c1 8-10 11-13 3l-20-64-4 20 4 62c1 12 0 22-2 34l-9 100c-1 9-17 9-18 0l-8-105h-4l-8 105c-1 9-17 9-18 0l-9-100c-2-12-3-22-2-34l4-62-4-20-20 64c-3 8-14 5-13-3l13-72c2-13 4-23 12-29 9-6 23-8 36-13z" />
      </g>
    </svg>
  );
}

export function ExamPanel({ items, locked }: { items: VisibleExamItem[]; locked: boolean }) {
  const { attempt, update } = useAttempt();
  const regions = (Object.keys(SPOTS) as ExamRegion[]).filter((r) => items.some((i) => i.region === r));
  const [region, setRegion] = useState<ExamRegion>(regions[0]);
  const done = (id: string) => attempt.examined.includes(id);
  const count = items.filter((i) => done(i.id)).length;

  return (
    <section id="exam" tabIndex={-1} aria-label="Physical exam" className="flex scroll-mt-48 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Physical exam</h2>
        <span className="text-xs text-slate-600">{count === 0 ? "Nothing examined yet" : `${count} done`}</span>
      </div>
      <p className="text-xs text-slate-600">Pick a part of the body, then what to do. Tell the patient first: you can ask in the chat.</p>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div role="group" aria-label="Part of the body" className="relative mx-auto h-[23rem] w-52">
          <Figure />
          {regions.map((r) => {
            const here = items.filter((i) => i.region === r);
            const doneHere = here.filter((i) => done(i.id)).length;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={region === r}
                onClick={() => setRegion(r)}
                style={{ left: `${SPOTS[r].left}%`, top: `${SPOTS[r].top}%` }}
                className={
                  "absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm " +
                  (region === r ? "border-blue-700 bg-blue-700 text-white" : "border-blue-300 bg-white text-blue-800 hover:border-blue-600")
                }
              >
                {doneHere === here.length && <span aria-hidden="true">✓ </span>}
                {r}
                <span className="sr-only">
                  : {doneHere} of {here.length} done
                </span>
              </button>
            );
          })}
        </div>
        <ul aria-label={region} className="flex flex-col gap-2">
          {items
            .filter((i) => i.region === region)
            .map((i) => (
              <li key={i.id} className={"flex flex-col gap-2 rounded-xl border p-3 " + (done(i.id) ? "border-blue-200 bg-blue-50/50" : "border-slate-200")}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">{i.label}</p>
                  {/* Stays a button once done, so keyboard users keep their place. */}
                  <button
                    type="button"
                    onClick={() => !done(i.id) && update((a) => examine(a, i.id))}
                    disabled={locked && !done(i.id)}
                    aria-disabled={done(i.id)}
                    className={
                      "shrink-0 rounded-lg font-semibold " +
                      (done(i.id)
                        ? "cursor-default bg-emerald-50 px-2.5 py-1 text-xs text-emerald-800 ring-1 ring-emerald-200"
                        : "bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-40")
                    }
                  >
                    {done(i.id) ? "✓ Done" : "Examine"}
                    <span className="sr-only"> {i.label}</span>
                  </button>
                </div>
                <div role="status" className={done(i.id) ? "" : "-mt-2"}>{done(i.id) && <p className="rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800">{i.finding}</p>}</div>
              </li>
            ))}
        </ul>
      </div>
      {count > 0 && (
        <details className="text-sm text-slate-700">
          <summary className="cursor-pointer font-medium text-slate-800">All your exam findings</summary>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
            {items
              .filter((i) => done(i.id))
              .map((i) => (
                <li key={i.id}>
                  <span className="font-medium">{i.label}:</span> {i.finding}
                </li>
              ))}
          </ul>
        </details>
      )}
    </section>
  );
}
