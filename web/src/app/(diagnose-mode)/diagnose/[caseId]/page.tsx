// Step 1 of the case: meet the patient. The story on the left, the opening
// vitals on the right. One plain note says which parts are real (or that the
// whole case is synthetic); the Results page shows sources item by item.
// Deliberately no diagnosis hints.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Portrait } from "@/ui/diagnose/portrait";
import { VitalsPanel } from "@/ui/diagnose/vitals-panel";
import { getCase, patientLine } from "@/services/cases";
import { stepHref } from "@/domain/diagnose/steps";

export async function generateMetadata({ params }: PageProps<"/diagnose/[caseId]">): Promise<Metadata> {
  return { title: `Patient: ${getCase((await params).caseId)?.title} · Clinical Reasoning Engine` };
}

export default async function DiagnoseIntroPage({ params }: PageProps<"/diagnose/[caseId]">) {
  const { caseId } = await params;
  const diagnoseCase = getCase(caseId);
  if (!diagnoseCase) notFound();
  const { patient, chiefComplaint, setting, openingVitals, place, origin, about, persona, exam } = diagnoseCase;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-800 ring-1 ring-blue-200">{place}</span>
          <span
            className={
              "rounded-full px-2.5 py-1 ring-1 " +
              (origin === "real-record" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-100 text-slate-700 ring-slate-200")
            }
          >
            {origin === "real-record" ? "Based on a real record" : "Synthetic case"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          {persona && (
            <Portrait
              id={persona.portrait}
              label={`Drawing of ${patient.name}, ${persona.looks.worried}`}
              className="size-32 shrink-0 rounded-2xl"
            />
          )}
          <div className="flex min-w-0 flex-1 basis-60 flex-col gap-3">
            <h1 className="text-sm font-medium text-slate-600">Chief complaint</h1>
            <blockquote className="border-l-4 border-blue-500 pl-4 text-2xl leading-snug text-slate-900">
              {chiefComplaint.text}
            </blockquote>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-slate-700">
          <p>{setting.text}</p>
          <p className="text-sm text-slate-600">
            {patient.name}, {patientLine(diagnoseCase)}
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Link
            href={stepHref(caseId, "workup")}
            className="self-start rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Start the work-up
          </Link>
          <p className="text-sm text-slate-600">
            You&apos;ll work in SOAP order: talk to the patient{exam && ", examine them"}, name three ranked differentials, then
            pick the tests you&apos;d order. Like in an OSCE, results only come back after you submit. The chart button is next to
            the patient&apos;s name at the top.
          </p>
        </div>
        <p className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">{about}</p>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Opening vitals</h2>
        <VitalsPanel values={openingVitals.values} bp={openingVitals.bp} />
        <p className="text-xs text-slate-600">{openingVitals.note}</p>
      </section>
    </div>
  );
}
