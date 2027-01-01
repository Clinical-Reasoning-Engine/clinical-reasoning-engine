"use client";

// The Work-up step, all on one page: the history chat, the physical exam (if
// the case has one) and your history notes on the left; vitals and test orders on the right, pinned while you scroll;
// the diagnosis and plan form underneath. Nothing hides behind tabs, so the
// vitals and the order panel stay in view while you take the history.

import { useRouter } from "next/navigation";

import { useAttempt } from "@/ui/diagnose/attempt-provider";
import { DifferentialForm } from "@/ui/diagnose/differential-form";
import { ExamPanel } from "@/ui/diagnose/exam-panel";
import { HistoryChat } from "@/ui/diagnose/history-chat";
import { HistoryTracker } from "@/ui/diagnose/history-tracker";
import { TestOrderPanel } from "@/ui/diagnose/test-order-panel";
import { VitalsPanel } from "@/ui/diagnose/vitals-panel";
import type { DiagnosisOption, HistoryItem, Persona, TestItem, VitalKey } from "@/domain/diagnose/case-types";
import { hasStarted } from "@/domain/diagnose/attempt";
import { stepHref } from "@/domain/diagnose/steps";

import type { VisibleExamItem } from "@/services/cases";

import { askThePatient } from "./actions";

function scrollToId(id: string) {
  const section = document.getElementById(id);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  // Move the keyboard there too, not just the view.
  section?.focus({ preventScroll: true });
}

export function Workup({
  caseId,
  title,
  patientName,
  chatIntro,
  vitals,
  bp,
  history,
  exam,
  persona,
  tests,
  diagnoses,
}: {
  caseId: string;
  title: string;
  patientName: string;
  chatIntro: string;
  vitals: Record<VitalKey, number>;
  bp?: { systolic: number; diastolic: number };
  history: HistoryItem[];
  /** Empty for cases without a physical exam. */
  exam: VisibleExamItem[];
  persona?: Persona;
  tests: TestItem[];
  diagnoses: DiagnosisOption[];
}) {
  const { attempt, reset } = useAttempt();
  const router = useRouter();

  // Start over = a fresh attempt from the beginning of the case (the Patient page).
  function startOver() {
    if (!window.confirm("Start this case over? Your questions, tests and answers will be cleared.")) return;
    reset();
    router.push(stepHref(caseId, "intro"));
  }
  const locked = attempt.submission !== null;
  const started = hasStarted(attempt);
  const steps = ["Take a history", ...(exam.length > 0 ? ["Examine the patient"] : []), "Order tests", "Give your diagnosis and plan below"];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Work-up</h1>
          <p className="sr-only">{title}</p>
          <p className="text-sm text-slate-600">
            {steps.map((s, i) => `${i + 1}. ${s}`).join("  ·  ")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {started && (
            <button
              onClick={startOver}
              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-slate-400"
            >
              Start over
            </button>
          )}
          <button
            onClick={() => scrollToId("diagnosis-and-plan")}
            className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            {locked ? "See your answers ↓" : "Ready? Diagnosis & plan ↓"}
          </button>
        </div>
      </div>

      {locked && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          You&apos;ve submitted this case. The work-up is read-only now.
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-5">
          <HistoryChat askAction={askThePatient} history={history} locked={locked} patientName={patientName} intro={chatIntro} persona={persona} />
          {exam.length > 0 && <ExamPanel items={exam} locked={locked} />}
          <HistoryTracker history={history} />
        </div>
        {/* Pinned under the header on large screens, with its own scroll, so vitals and orders never leave view. */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-44 lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto lg:pb-1">
          <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Vitals</h2>
            <VitalsPanel values={vitals} bp={bp} compact />
          </section>
          <TestOrderPanel tests={tests} locked={locked} />
        </aside>
      </div>

      <section id="diagnosis-and-plan" tabIndex={-1} aria-label="Diagnosis and plan" className="scroll-mt-48 flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Diagnosis &amp; plan</h2>
        <DifferentialForm caseId={caseId} diagnoses={diagnoses} tests={tests} onGoToTests={() => scrollToId("orders")} />
      </section>
    </div>
  );
}
