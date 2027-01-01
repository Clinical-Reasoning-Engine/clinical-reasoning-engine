// Step 3 of the case: score and feedback. Grading runs on the server
// (actions.ts); this page only renders the client view that asks for it.

import type { Metadata } from "next";
import { getCase } from "@/services/cases";

import { ResultsView } from "./results-view";

export async function generateMetadata({ params }: PageProps<"/diagnose/[caseId]/results">): Promise<Metadata> {
  return { title: `Results: ${getCase((await params).caseId)?.title} · Clinical Reasoning Engine` };
}

export default async function DiagnoseResultsPage({ params }: PageProps<"/diagnose/[caseId]/results">) {
  const { caseId } = await params;
  // The layout's dynamicParams = false means only known case ids get here.
  const { title } = getCase(caseId)!;
  return <ResultsView caseId={caseId} caseTitle={title} />;
}
