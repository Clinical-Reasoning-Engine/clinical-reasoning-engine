// Step 1 of the case: meet the patient. The story on the left, the opening
// vitals on the right. One plain note says which parts are real (or that the
// whole case is synthetic); the Results page shows sources item by item.
// Deliberately no diagnosis hints.

import Link from "next/link";
import { notFound } from "next/navigation";

import { VitalsPanel } from "@/components/diagnose/vitals-panel";
import { getDiagnoseCase, patientLine } from "@/lib/diagnose/cases";
import { stepHref } from "@/lib/diagnose/steps";

export default async function DiagnoseIntroPage({ params }: PageProps<"/diagnose/[caseId]">) {
  const { caseId } = await params;
  const diagnoseCase = getDiagnoseCase(caseId);
  if (!diagnoseCase) notFound();
  const { patient, chiefComplaint, setting, openingVitals, place, origin, about } = diagnoseCase;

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
        <div className="flex flex-col gap-3">
          <h1 className="text-sm font-medium text-slate-500">Chief complaint</h1>
          <blockquote className="border-l-4 border-blue-500 pl-4 text-2xl leading-snug text-slate-900">
            {chiefComplaint.text}
          </blockquote>
        </div>
        <div className="flex flex-col gap-1 text-slate-700">
          <p>{setting.text}</p>
          <p className="text-sm text-slate-500">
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
            On the next page you&apos;ll talk to the patient, order tests from the panel beside the chat, then give three
            ranked differentials and a plan. The chart button is next to the patient&apos;s name at the top.
          </p>
        </div>
        <p className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">{about}</p>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Opening vitals</h2>
        <VitalsPanel values={openingVitals.values} bp={openingVitals.bp} />
        <p className="text-xs text-slate-500">{openingVitals.note}</p>
      </section>
    </div>
  );
}
