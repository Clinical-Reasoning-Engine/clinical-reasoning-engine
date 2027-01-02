// Step 2 of the case, in SOAP order: history, exam, differentials, plan.
// This server page looks up the case and hands only what the browser needs to
// the client component (not the answer key, and not the test results).

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { examForStudent, getCase, historyForStudent, testsForStudent } from "@/services/cases";

import { Workup } from "./workup";

export async function generateMetadata({ params }: PageProps<"/diagnose/[caseId]/workup">): Promise<Metadata> {
  return { title: `Work-up: ${getCase((await params).caseId)?.title} · Clinical Reasoning Engine` };
}

export default async function DiagnoseWorkupPage({ params }: PageProps<"/diagnose/[caseId]/workup">) {
  const { caseId } = await params;
  const c = getCase(caseId);
  if (!c) notFound();
  return (
    <Workup
      caseId={caseId}
      title={c.title}
      patientName={c.patient.name}
      chatIntro={c.chatIntro}
      vitals={c.openingVitals.values}
      bp={c.openingVitals.bp}
      history={historyForStudent(c)}
      exam={examForStudent(c)}
      persona={c.persona}
      tests={testsForStudent(c)}
      diagnoses={c.diagnoses}
    />
  );
}
