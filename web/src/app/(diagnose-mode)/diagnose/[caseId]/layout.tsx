// Frame for every page of one Diagnose-mode case: sign-in check, a pinned
// header (app name, chart, user, patient banner, progress) and the
// not-medical-advice footer.

import Link from "next/link";

import { RequireAuth } from "@/components/auth/require-auth";
import { UserBar } from "@/components/auth/user-bar";
import { AttemptProvider } from "@/components/diagnose/attempt-provider";
import { Disclaimer } from "@/components/diagnose/disclaimer";
import { PatientBanner } from "@/components/diagnose/patient-banner";
import { StepNav } from "@/components/diagnose/step-nav";
import { chartForStudent, getDiagnoseCase, patientLine } from "@/lib/diagnose/cases";
import { DIAGNOSE_CASE_IDS } from "@/lib/diagnose/steps";

// Build one set of pages per known case; any other /diagnose/<id> is a 404.
export function generateStaticParams() {
  return DIAGNOSE_CASE_IDS.map((caseId) => ({ caseId }));
}
export const dynamicParams = false;

export default async function DiagnoseCaseLayout({ children, params }: LayoutProps<"/diagnose/[caseId]">) {
  const { caseId } = await params;
  // dynamicParams = false means only known ids reach this layout.
  const diagnoseCase = getDiagnoseCase(caseId)!;
  const { patient, title, openingVitals } = diagnoseCase;

  return (
    <>
      <RequireAuth>
        {/* Pinned on tablets and up; on phones it would cover too much of the screen. */}
        <header className="z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur md:sticky md:top-0">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="flex h-12 items-center justify-between gap-4 border-b border-slate-100">
              <Link href="/" className="flex items-center gap-2 truncate text-sm font-semibold text-slate-800 hover:text-blue-700">
                <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-blue-600 text-xs font-bold text-white">
                  +
                </span>
                Clinical Reasoning Engine
              </Link>
              <UserBar />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
              <PatientBanner
                name={patient.name}
                patientLine={patientLine(diagnoseCase)}
                title={title}
                vitals={openingVitals.values}
                bp={openingVitals.bp}
                chart={chartForStudent(diagnoseCase.chart)}
              />
              <StepNav caseId={caseId} />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          <AttemptProvider caseId={caseId}>{children}</AttemptProvider>
        </main>
      </RequireAuth>
      <Disclaimer />
    </>
  );
}
