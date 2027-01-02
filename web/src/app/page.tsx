// Landing page: what the app is, how a case works, and the case picker
// ("Today's intake": mode toggle, filters, cards), and where the data comes from.

import Link from "next/link";

import { Portrait } from "@/ui/diagnose/portrait";
import { CaseLibrary } from "@/ui/home/case-library";
import { featuredPatient, listCaseSummaries } from "@/services/cases";
import { GRADE_WEIGHTS } from "@/domain/diagnose/grade";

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
    title: "Examine, then decide",
    text: "Check the vitals and do the physical exam if the case has one. Then name three ranked differentials and the tests you'd order.",
  },
  {
    title: "Commit and get feedback",
    text: `Submit, and your test results come back with your score. You're scored on history (${GRADE_WEIGHTS.history}), differentials (${GRADE_WEIGHTS.differentials}) and plan (${GRADE_WEIGHTS.plan}), with an explanation of everything you missed.`,
  },
];

export default function Home() {
  const cases = listCaseSummaries();
  const featured = featuredPatient();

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

      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <section className="border-b border-slate-200 bg-gradient-to-b from-white to-blue-50/60">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:py-20">
            <div className="flex flex-col gap-6">
              <p className="text-sm font-semibold text-blue-700">For preclinical medical students</p>
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
                Practice diagnosing patients before you meet real ones.
              </h1>
              <p className="max-w-2xl text-lg text-slate-700">
                Talk to a virtual patient in your own words, order tests, commit to a ranked differential and a work-up
                plan, and get graded feedback that explains what you missed and why it matters.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#cases" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:border-slate-400">
                  Browse {cases.length} cases
                </a>
                <a href="#how" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:border-slate-400">
                  How a case works
                </a>
              </div>
            </div>

            {/* The one patient we go deep on, and the one we show in demos. */}
            <section aria-labelledby="featured" className="flex flex-col gap-4 rounded-3xl border border-blue-200 bg-white p-6 shadow-md">
              <div className="flex items-center gap-4">
                {featured.portrait && <Portrait id={featured.portrait} className="size-24 shrink-0 rounded-2xl" />}
                <div>
                  <p className="text-sm font-semibold text-blue-700">Start here</p>
                  <h2 id="featured" className="text-2xl font-semibold text-slate-900">
                    Meet {featured.name}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {featured.patientLine} · {featured.place}
                  </p>
                </div>
              </div>
              <p className="text-lg leading-snug text-slate-900">{featured.says}</p>
              <p className="text-sm text-slate-600">Take the history, do the physical exam, order tests, then commit to a diagnosis.</p>
              <Link
                href={`/diagnose/${featured.caseId}`}
                className="self-start rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                See {featured.name.split(" ")[0]} now
              </Link>
            </section>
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
              <h2 className="text-3xl font-bold text-slate-900">Today&apos;s intake</h2>
              <p className="max-w-3xl text-slate-600">
                Each patient tells you why they came in, never what they have. &ldquo;Real record&rdquo; cases use vitals
                and labs from a real, de-identified hospital stay; &ldquo;synthetic&rdquo; cases are written by our team.
                You&apos;ll be asked to sign in (or continue as a guest) when you start.
              </p>
            </div>
            <CaseLibrary cases={cases} />
          </div>
        </section>

      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 sm:px-6">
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
          <p>
            <Link className="underline" href="/privacy">
              Privacy and accessibility
            </Link>{" "}
            · <Link className="underline" href="/terms">
              Terms
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
