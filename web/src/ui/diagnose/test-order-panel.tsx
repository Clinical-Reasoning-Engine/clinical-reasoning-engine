"use client";

// The tests the student would order: their Plan (MVP-5). Like in an OSCE, no
// results come back here. They arrive on the Results page, after submitting,
// so the diagnosis has to come from the history and the exam.

import { orderTest, removeTest } from "@/domain/diagnose/attempt";
import type { VisibleTest } from "@/services/cases";

import { useAttempt } from "./attempt-provider";

export function TestOrderPanel({ tests, locked }: { tests: VisibleTest[]; locked: boolean }) {
  const { attempt, update } = useAttempt();

  return (
    <ul id="orders" aria-label="Tests to order" className="flex flex-col">
      {tests.map((t) => {
        const ordered = attempt.testsOrdered.includes(t.id);
        return (
          <li key={t.id} className="flex items-center justify-between gap-3 border-t border-slate-200 py-1.5">
            <div className="min-w-0">
              <p className="font-medium text-slate-900">{t.label}</p>
              <p className="text-xs text-slate-600">{t.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => update((a) => (ordered ? removeTest(a, t.id) : orderTest(a, t.id)))}
              disabled={locked}
              className={
                "min-h-11 shrink-0 rounded-full border border-blue-600 px-4 text-sm font-semibold " +
                (ordered ? "bg-background text-emerald-800 hover:bg-blue-50" : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40")
              }
            >
              {ordered ? "✓ Ordered" : "Order"}
              <span className="sr-only"> {t.label}{ordered && ", press to take it off your plan"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
