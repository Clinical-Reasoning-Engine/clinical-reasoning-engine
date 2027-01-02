"use client";

// Assessment and Plan, the second half of SOAP (MVP-6): three ranked
// differentials with the findings that support #1, then the tests to order.
// Both are one form with one Submit button.

import { useRouter } from "next/navigation";

import { canSubmit, type Draft } from "@/domain/diagnose/attempt";
import type { DiagnosisOption } from "@/domain/diagnose/case-types";
import { stepHref } from "@/domain/diagnose/steps";
import type { VisibleTest } from "@/services/cases";

import { useAttempt } from "./attempt-provider";
import { SoapSection } from "./soap-section";
import { TestOrderPanel } from "./test-order-panel";

const RANK_LABELS = ["#1 Most likely (your diagnosis)", "#2", "#3"];
const FIELD = "w-full rounded-xl border border-slate-500 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-600 disabled:opacity-70";

export function DifferentialForm({
  caseId,
  diagnoses,
  tests,
  className,
}: {
  caseId: string;
  diagnoses: DiagnosisOption[];
  tests: VisibleTest[];
  className: string;
}) {
  const { attempt, update } = useAttempt();
  const router = useRouter();
  const saved = attempt.submission;
  // Kept in the attempt while typing, so a page refresh doesn't lose it.
  const { differentials, supportingFindings: findings, planNote } = saved ?? attempt.draft;
  const edit = (change: Partial<Draft>) => update((a) => ({ ...a, draft: { ...a.draft, ...change } }));
  const locked = saved !== null;
  const count = attempt.testsOrdered.length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit(differentials) || locked) return;
    update((a) => ({
      ...a,
      submission: {
        differentials: [differentials[0].trim(), differentials[1].trim(), differentials[2].trim()],
        supportingFindings: findings.trim(),
        planNote: planNote.trim(),
        submittedAt: new Date().toISOString(),
      },
    }));
    router.push(stepHref(caseId, "results"));
  }

  return (
    <form onSubmit={submit} className={className}>
      <datalist id="diagnosis-options">
        {diagnoses.map((d) => (
          <option key={d.id} value={d.label} />
        ))}
      </datalist>

      <SoapSection id="assessment" name="Assessment" about="What do you think it is?">
        <fieldset disabled={locked} className="flex flex-col gap-3">
          <legend className="sr-only">Differential diagnosis (ranked)</legend>
          {RANK_LABELS.map((label, i) => (
            <label key={label} className="flex flex-col gap-1 text-sm text-slate-700">
              {label}
              <input
                list="diagnosis-options"
                value={differentials[i]}
                onChange={(e) => edit({ differentials: differentials.map((v, j) => (j === i ? e.target.value : v)) as Draft["differentials"] })}
                placeholder="Start typing or pick from the list"
                className={FIELD}
              />
            </label>
          ))}
          <label className="flex flex-col gap-1 text-sm text-slate-700">
            Findings that support #1
            <textarea
              value={findings}
              onChange={(e) => edit({ supportingFindings: e.target.value })}
              rows={3}
              placeholder="From the history, vitals and exam"
              className={FIELD}
            />
          </label>
        </fieldset>
      </SoapSection>

      <SoapSection id="plan" name="Plan" about="What would you order? Results come back after you submit.">
        <TestOrderPanel tests={tests} locked={locked} />
        <label className="flex flex-col gap-1 text-sm text-slate-700">
          Anything else in your plan? (optional, not scored yet)
          <textarea value={planNote} onChange={(e) => edit({ planNote: e.target.value })} disabled={locked} rows={2} className={FIELD} />
        </label>
        {locked ? (
          <button
            type="button"
            onClick={() => router.push(stepHref(caseId, "results"))}
            className="min-h-12 self-start rounded-full bg-amber-500 px-6 font-semibold text-background hover:bg-amber-700"
          >
            See results
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <p role="status" className="text-sm text-slate-700">
              {count === 0 ? "No tests ordered yet." : `${count} ${count === 1 ? "test" : "tests"} ordered.`}
            </p>
            <button
              type="submit"
              disabled={!canSubmit(differentials)}
              className="min-h-12 self-start rounded-full bg-amber-500 px-6 font-semibold text-background hover:bg-amber-700 disabled:opacity-50"
            >
              Submit and see results
            </button>
            <p className="text-sm text-slate-600">
              {canSubmit(differentials) ? "You can't change your answers afterwards." : "Fill in all three differentials to submit."}
            </p>
          </div>
        )}
      </SoapSection>
    </form>
  );
}
