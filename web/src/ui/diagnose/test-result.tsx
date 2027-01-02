// One test result on the Results page: lab values as a small lab report (value,
// normal range, H/L flag in red), then the summary or the imaging read.

import type { LabRow, TestItem } from "@/domain/diagnose/case-types";

/** A result: lab rows as a small lab report, then the summary or the imaging read. */
export function TestResult({ test }: { test: TestItem }) {
  return (
    <div className="flex flex-col gap-1.5">
      {test.rows && test.rows.length > 0 && <LabReport rows={test.rows} />}
      <p className="text-sm text-slate-800">{test.result}</p>
    </div>
  );
}

function LabReport({ rows }: { rows: LabRow[] }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-slate-600">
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
              {r.value} <span className="text-slate-600">{r.unit}</span>
            </td>
            <td className="py-1 pr-2 text-slate-600">{r.range}</td>
            <td className="py-1 font-bold">
              {r.flag && <span aria-hidden="true">{r.flag}</span>}
              {r.flag && <span className="sr-only">{r.flag === "H" ? "high" : "low"}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
