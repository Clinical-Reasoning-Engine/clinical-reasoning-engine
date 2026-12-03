"use client";

// Order tests and see results (MVP-5), in the Work-up sidebar next to the
// chat. Each test has a clear Order button; once ordered, its result shows
// right under it as a lab report (value, normal range, H/L flag in red).
// Which results come from the real record is shown on the Results page.

import { orderTest } from "@/domain/diagnose/attempt";
import type { LabRow, TestItem } from "@/domain/diagnose/case-types";

import { useAttempt } from "./attempt-provider";

export function TestOrderPanel({ tests, locked }: { tests: TestItem[]; locked: boolean }) {
  const { attempt, update } = useAttempt();
  const count = attempt.testsOrdered.length;

  return (
    <section id="orders" className="scroll-mt-48 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Order tests</h2>
        <span className="text-xs text-slate-500">{count === 0 ? "None ordered yet" : `${count} ordered`}</span>
      </div>
      <p className="text-xs text-slate-600">
        Press <span className="font-semibold">Order</span> to get a result. What you order becomes your work-up plan, so
        choose with purpose.
      </p>
      <ul className="flex flex-col gap-2">
        {tests.map((t) => {
          const ordered = attempt.testsOrdered.includes(t.id);
          return (
            <li
              key={t.id}
              className={"flex flex-col gap-2 rounded-xl border p-3 " + (ordered ? "border-blue-200 bg-blue-50/50" : "border-slate-200")}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{t.label}</p>
                  <p className="text-xs text-slate-500">{t.detail}</p>
                </div>
                {ordered ? (
                  <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    ✓ Ordered
                  </span>
                ) : (
                  <button
                    onClick={() => update((a) => orderTest(a, t.id))}
                    disabled={locked}
                    className="shrink-0 rounded-lg bg-blue-600 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                  >
                    Order
                  </button>
                )}
              </div>
              {ordered && <TestResult test={t} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A result: lab rows as a small lab report, then the summary or the imaging read. */
export function TestResult({ test }: { test: TestItem }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-white p-2">
      {test.rows && test.rows.length > 0 && <LabReport rows={test.rows} />}
      <p className="text-sm text-slate-800">{test.result}</p>
    </div>
  );
}

export function LabReport({ rows }: { rows: LabRow[] }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-slate-500">
          <th className="py-0.5 pr-2 font-medium">Test</th>
          <th className="py-0.5 pr-2 text-right font-medium">Result</th>
          <th className="py-0.5 pr-2 font-medium">Normal</th>
          <th className="py-0.5 font-medium">
            <span className="sr-only">Flag</span>
          </th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {rows.map((r) => (
          <tr key={r.name} className={"border-t border-slate-100 " + (r.flag ? "text-red-700" : "text-slate-800")}>
            <td className="py-1 pr-2">{r.name}</td>
            <td className={"py-1 pr-2 text-right " + (r.flag ? "font-semibold" : "")}>
              {r.value} <span className="text-slate-500">{r.unit}</span>
            </td>
            <td className="py-1 pr-2 text-slate-500">{r.range}</td>
            <td className="py-1 font-bold" aria-label={r.flag === "H" ? "high" : r.flag === "L" ? "low" : undefined}>
              {r.flag ?? ""}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
