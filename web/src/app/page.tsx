// Landing page: what the app is, how a case works, the case list (with
// filters by body system), Manage mode, and where the data comes from.

import Link from "next/link";

import { CaseLibrary } from "@/components/home/case-library";
import { listCaseSummaries } from "@/lib/diagnose/cases";
import { GRADE_WEIGHTS } from "@/lib/diagnose/grade";

const STEPS = [
  {
    title: "Meet the patient",
    text: "Read the chief complaint, check the vitals and open the chart, just like before you walk into the room.",
  },
  {
    title: "Take a history",
    text: "Ask questions in your own words: HPI (OPQRST), past history, meds, allergies, family and social history, review of systems.",
  },
  {
    title: "Order tests",
    text: "Order labs and imaging from the panel next to the chat. Results come back as a lab report, with abnormal values in red.",
  },
  {
    title: "Commit and get feedback",
    text: `Give three ranked differentials and a plan. You're scored on history (${GRADE_WEIGHTS.history}), differentials (${GRADE_WEIGHTS.differentials}) and plan (${GRADE_WEIGHTS.plan}), with an explanation of everything you missed.`,
  },
];

export default function Home() {
  const cases = listCaseSummaries();

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <span className="flex items-center gap-2 font-semibold text-slate-900">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-lg bg-blue-600 text-sm font-bold text-white">
              +
            </span>
            Clinical Reasoning Engine
          </span>
          <nav className="flex items-center gap-4 text-sm">
            <a href="#cases" className="text-slate-600 hover:text-slate-900">
              Cases
            </a>
            <a href="#how" className="hidden text-slate-600 hover:text-slate-900 sm:inline">
              How it works
            </a>
            <Link href="/login" className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-800 hover:border-slate-400">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="border-b border-slate-200 bg-gradient-to-b from-white to-blue-50/60">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 lg:py-20">
            <p className="text-sm font-semibold text-blue-700">For preclinical medical students</p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              Practice diagnosing patients before you meet real ones.
            </h1>
            <p className="max-w-2xl text-lg text-slate-700">
              Talk to a virtual patient in your own words, order tests, commit to a ranked differential and a work-up
              plan, and get graded feedback that explains what you missed and why it matters.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#cases" className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700">
                Browse {cases.length} cases
              </a>
              <a href="#how" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:border-slate-400">
                How a case works
              </a>
            </div>
          </div>
        </section>

        <section id="how" className="scroll-mt-4 border-b border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6">
            <h2 className="text-2xl font-semibold text-slate-900">How a case works</h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <span className="grid size-8 place-items-center rounded-full bg-blue-600 text-sm font-semibold text-white">{i + 1}</span>
                  <h3 className="font-semibold text-slate-900">{s.title}</h3>
                  <p className="text-sm text-slate-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="cases" className="scroll-mt-4">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold text-slate-900">Diagnose mode: cases</h2>
              <p className="max-w-3xl text-slate-600">
                Each case is one patient. &ldquo;Real record&rdquo; cases use vitals and labs from a real, de-identified
                hospital stay; &ldquo;synthetic&rdquo; cases are written by our team. You&apos;ll be asked to sign in
                (or continue as a guest) when you start.
              </p>
            </div>
            <CaseLibrary cases={cases} />
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold text-slate-900">Manage mode (preview)</h2>
              <p className="max-w-3xl text-slate-600">
                Treat a patient in septic shock hour by hour. Give fluids or vasopressors and watch the vitals respond:
                the next hour is matched to what happened to similar real ICU patients.
              </p>
            </div>
            <Link
              href="/case/sepsis"
              className="justify-self-start rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:border-slate-400"
            >
              Try Manage mode →
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:px-6">
          <p>
            <strong className="font-semibold text-slate-700">Educational simulation, not medical advice.</strong> No
            clinician has reviewed these cases yet.
          </p>
          <p>
            Real-record cases use the{" "}
            <a className="underline" href="https://physionet.org/content/mimic-iv-demo/2.2/">
              MIMIC-IV Clinical Database Demo
            </a>{" "}
            (Johnson et al., 2023, PhysioNet) under the{" "}
            <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/">
              Open Database License
            </a>
            . Built by The Operators for COMP 490/L at CSU Northridge.
          </p>
        </div>
      </footer>
    </div>
  );
}
