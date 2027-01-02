"use client";

// Where you are in the case: Patient → Work-up → Results. It shows progress
// only; it isn't a set of links, so a student can't skip ahead to Results.

import { usePathname } from "next/navigation";

import { DIAGNOSE_STEPS, stepIndexForPath } from "@/domain/diagnose/steps";

export function StepNav({ caseId }: { caseId: string }) {
  const current = stepIndexForPath(usePathname(), caseId);

  return (
    <ol className="order-last flex w-full flex-wrap md:order-none md:w-auto items-center gap-1 text-sm" aria-label="Case progress">
      {DIAGNOSE_STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={step.id} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true" className="px-1 text-slate-300">›</span>}
            <span
              aria-current={state === "current" ? "step" : undefined}
              className={
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 " +
                (state === "current"
                  ? "bg-blue-50 font-semibold text-blue-800 ring-1 ring-blue-300"
                  : state === "done"
                    ? "text-blue-700"
                    : "text-slate-600")
              }
            >
              <span
                className={
                  "grid size-5 place-items-center rounded-full text-[11px] " +
                  (state === "todo" ? "border border-slate-300" : "bg-blue-600 text-white")
                }
              >
                {state === "done" ? "✓" : i + 1}
              </span>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
