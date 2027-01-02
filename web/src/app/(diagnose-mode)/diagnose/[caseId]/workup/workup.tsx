"use client";

// The Work-up step, in the order of a SOAP note: Subjective (the history),
// Objective (vitals and physical exam), Assessment (differentials), Plan (tests
// to order). One column on a phone, two on a tablet, three on a computer, where
// A and P share the last one. Only the page scrolls: nothing is pinned and
// nothing has a scrollbar of its own.

import { useRouter } from "next/navigation";

import { useAttempt } from "@/ui/diagnose/attempt-provider";
import { DifferentialForm } from "@/ui/diagnose/differential-form";
import { ExamPanel } from "@/ui/diagnose/exam-panel";
import { HistoryChat } from "@/ui/diagnose/history-chat";
import { HistoryTracker } from "@/ui/diagnose/history-tracker";
import { SoapSection } from "@/ui/diagnose/soap-section";
import { VitalsPanel } from "@/ui/diagnose/vitals-panel";
import type { DiagnosisOption, HistoryItem, Persona, VitalKey } from "@/domain/diagnose/case-types";
import { hasStarted } from "@/domain/diagnose/attempt";
import { stepHref } from "@/domain/diagnose/steps";
import type { VisibleExamItem, VisibleTest } from "@/services/cases";

import { askThePatient } from "./actions";

const PARTS = ["Subjective", "Objective", "Assessment", "Plan"];

// Where A and P go on a computer. "contents" hands them to the page's grid, so
// on a tablet they sit side by side under S and O.
const LAST_PARTS = {
  /** The exam fills the middle column, so A and P stack in the third. */
  withExam: "contents xl:row-span-2 xl:flex xl:flex-col xl:gap-10",
  /** Vitals alone are short, so A goes under them and P gets the third column. */
  withoutExam: "contents xl:[&>#plan]:col-start-3 xl:[&>#plan]:row-span-2 xl:[&>#plan]:row-start-1",
};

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
  tests: VisibleTest[];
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

  return (
    <div className="flex flex-col gap-6">
      {/* On a computer all four parts are side by side, so the title and links would only push them down. */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 xl:contents">
        <h1 className="text-2xl font-semibold text-slate-900 xl:sr-only">
          Work-up<span className="sr-only">: {title}</span>
        </h1>
        <nav aria-label="Parts of the work-up" className="flex flex-wrap gap-x-5 xl:hidden">
          {PARTS.map((p) => (
            <a key={p} href={`#${p.toLowerCase()}`} className="py-2.5 text-blue-700 underline">
              {p}
            </a>
          ))}
        </nav>
      </div>

      {locked && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          You&apos;ve submitted this case. The work-up is read-only now.
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] xl:grid-rows-[auto_1fr]">
        <SoapSection id="subjective" name="Subjective" about="Take the history in your own words." className="xl:row-span-2">
          <HistoryChat askAction={askThePatient} history={history} locked={locked} patientName={patientName} intro={chatIntro} persona={persona} />
          <HistoryTracker history={history} />
        </SoapSection>

        <SoapSection
          id="objective"
          name="Objective"
          about={exam.length > 0 ? "Check the vitals and examine the patient." : "Check the vitals."}
          className={exam.length > 0 ? "xl:row-span-2" : ""}
        >
          <VitalsPanel values={vitals} bp={bp} compact />
          {exam.length > 0 ? (
            <ExamPanel items={exam} heartRate={vitals.hr} locked={locked} />
          ) : (
            <p className="text-sm text-slate-600">This case doesn&apos;t have a physical exam yet.</p>
          )}
        </SoapSection>

        <DifferentialForm caseId={caseId} diagnoses={diagnoses} tests={tests} className={exam.length > 0 ? LAST_PARTS.withExam : LAST_PARTS.withoutExam} />
      </div>

      {hasStarted(attempt) && (
        <button onClick={startOver} className="min-h-11 self-start rounded-full border border-slate-300 px-4 text-sm text-slate-800 hover:border-slate-500">
          Start over
        </button>
      )}
    </div>
  );
}
