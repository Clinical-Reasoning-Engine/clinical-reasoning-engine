// Frame for every page of one Diagnose-mode case: sign-in check, a header (app
// name, progress, user, patient, chart) and the not-medical-advice footer. The
// "exam-room" class gives these pages their dark colors (globals.css).

import { Lexend } from "next/font/google";
import Link from "next/link";

import { RequireAuth } from "@/ui/auth/require-auth";
import { UserBar } from "@/ui/auth/user-bar";
import { AttemptProvider } from "@/ui/diagnose/attempt-provider";
import { Disclaimer } from "@/ui/diagnose/disclaimer";
import { PatientBanner } from "@/ui/diagnose/patient-banner";
import { StepNav } from "@/ui/diagnose/step-nav";
import { caseIds, chartForStudent, getCase, patientLine } from "@/services/cases";

const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });

// Build one set of pages per known case; any other /diagnose/<id> is a 404.
export function generateStaticParams() {
  return caseIds().map((caseId) => ({ caseId }));
}
export const dynamicParams = false;

export default async function DiagnoseCaseLayout({ children, params }: LayoutProps<"/diagnose/[caseId]">) {
  const { caseId } = await params;
  // dynamicParams = false means only known ids reach this layout.
  const diagnoseCase = getCase(caseId)!;
  const { patient, title } = diagnoseCase;

  return (
    <div className={`exam-room flex flex-1 flex-col ${lexend.variable}`}>
      <RequireAuth>
        <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 pt-4 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-800 hover:text-blue-700">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-md bg-blue-600 font-bold text-white">
              +
            </span>
            Clinical Reasoning Engine
          </Link>
          <StepNav caseId={caseId} />
          <UserBar />
          <div className="w-full border-t border-slate-200 pt-3">
            <PatientBanner
              name={patient.name}
              patientLine={patientLine(diagnoseCase)}
              title={title}
              chart={chartForStudent(diagnoseCase.chart)}
              portrait={diagnoseCase.persona?.portrait}
            />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          <AttemptProvider caseId={caseId}>{children}</AttemptProvider>
        </main>
      </RequireAuth>
      <Disclaimer />
    </div>
  );
}
