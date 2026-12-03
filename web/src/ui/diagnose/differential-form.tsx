"use client";

// Submit 3 ranked differentials, the findings that support #1, and the work-up
// plan (MVP-6). The plan is the set of tests ordered in the Order tests panel.

import { useRouter } from "next/navigation";
import { useState } from "react";

import { canSubmit } from "@/domain/diagnose/attempt";
import type { DiagnosisOption, TestItem } from "@/domain/diagnose/case-types";
import { stepHref } from "@/domain/diagnose/steps";

import { useAttempt } from "./attempt-provider";

const RANK_LABELS = ["#1 Most likely (your diagnosis)", "#2", "#3"];

export function DifferentialForm({
  caseId,
  diagnoses,
  tests,
  onGoToTests,
}: {
  caseId: string;
  diagnoses: DiagnosisOption[];
  tests: TestItem[];
  onGoToTests: () => void;
}) {
  const { attempt, update } = useAttempt();
  const router = useRouter();
  const saved = attempt.submission;
  const [differentials, setDifferentials] = useState<string[]>(saved?.differentials ?? ["", "", ""]);
  const [findings, setFindings] = useState(saved?.supportingFindings ?? "");
  const [planNote, setPlanNote] = useState(saved?.planNote ?? "");
  const ordered = tests.filter((t) => attempt.testsOrdered.includes(t.id));
  const locked = saved !== null;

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
    <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-2">
      <datalist id="diagnosis-options">
        {diagnoses.map((d) => (
          <option key={d.id} value={d.label} />
        ))}
      </datalist>

      <fieldset disabled={locked} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <legend className="px-1 text-sm font-semibold text-slate-800">Differential diagnosis (ranked)</legend>
        {RANK_LABELS.map((label, i) => (
          <label key={label} className="flex flex-col gap-1 text-sm text-slate-700">
            {label}
            <input
              list="diagnosis-options"
              value={differentials[i]}
              onChange={(e) => setDifferentials((d) => d.map((v, j) => (j === i ? e.target.value : v)))}
              placeholder="Start typing or pick from the list"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </label>
        ))}
        <label className="flex flex-col gap-1 text-sm text-slate-700">
          Findings that support #1
          <textarea
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            rows={3}
            placeholder="History, vitals and results that point to your #1"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </label>
      </fieldset>

      <fieldset disabled={locked} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <legend className="px-1 text-sm font-semibold text-slate-800">Work-up plan</legend>
        {ordered.length === 0 ? (
          <p className="text-sm text-red-700">
            You haven&apos;t ordered any tests yet.{" "}
            <button type="button" onClick={onGoToTests} className="font-semibold underline">
              Go to Order tests
            </button>
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {ordered.map((t) => (
              <li key={t.id} className="rounded-full border border-blue-200 px-3 py-1 text-sm text-blue-800">
                {t.label}
              </li>
            ))}
          </ul>
        )}
        <label className="flex flex-col gap-1 text-sm text-slate-700">
          Anything else in your plan? (optional, not scored yet)
          <textarea
            value={planNote}
            onChange={(e) => setPlanNote(e.target.value)}
            rows={2}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </label>
      </fieldset>

      <div className="lg:col-span-2">
      {locked ? (
        <button
          type="button"
          onClick={() => router.push(stepHref(caseId, "results"))}
          className="self-start rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          See results
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={!canSubmit(differentials)}
            className="self-start rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
          >
            Submit and see results
          </button>
          <p className="text-xs text-slate-500">Fill in all three differentials to submit. You can&apos;t change answers afterwards.</p>
        </div>
      )}
      </div>
    </form>
  );
}
