"use client";

// Step 3 of the case: the score, then feedback that teaches. The attempt lives
// in this browser (sessionStorage), so we send it to the server to be graded
// (actions.ts) and show what comes back. Signed-in students then get a summary
// saved to their account (My attempts); guests don't.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { useAuth } from "@/ui/auth/auth-provider";
import { useAttempt } from "@/ui/diagnose/attempt-provider";
import { TestResult } from "@/ui/diagnose/test-result";
import { SOURCE_LABELS, type Source } from "@/domain/diagnose/case-types";
import type { GradeResult, SlotVerdict } from "@/domain/diagnose/grade";
import { stepHref } from "@/domain/diagnose/steps";
import { saveGradedAttempt } from "@/services/attempts";
import { describeError } from "@/shared/layer-error";

import { gradeMyAttempt, type GradeResponse } from "./actions";

const VERDICT_TEXT: Record<SlotVerdict, string> = {
  correct: "Right. This is the diagnosis.",
  partial: "Close, but not the whole picture. Half credit.",
  "correct-not-first": "This is the diagnosis. It belonged at #1.",
  alternative: "A reasonable alternative to rule out.",
  overlap: "This overlaps with the diagnosis. A distinct alternative would teach you more.",
  "off-target": "Doesn't fit this case well.",
  unrecognized: "We couldn't match this to a diagnosis. Pick from the suggestions as you type.",
  duplicate: "Same as an earlier pick, so it only counts once.",
};

const GOOD: SlotVerdict[] = ["correct", "correct-not-first", "alternative"];

// True only in the browser, after hydration. The attempt comes from
// sessionStorage, which the server can't see, so we wait for it.
const subscribeNothing = () => () => {};
function useInBrowser() {
  return useSyncExternalStore(subscribeNothing, () => true, () => false);
}

type SaveStatus = "saving" | "saved" | "failed" | "guest";

export function ResultsView({ caseId, caseTitle }: { caseId: string; caseTitle: string }) {
  const { attempt, reset } = useAttempt();
  const { student } = useAuth();
  const uid = student?.uid ?? null;
  const [saved, setSaved] = useState<{ for: string; ok: boolean } | null>(null);
  const router = useRouter();
  const inBrowser = useInBrowser();
  const [response, setResponse] = useState<{ for: string; value: GradeResponse } | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const submittedAt = attempt.submission?.submittedAt ?? null;

  useEffect(() => {
    if (!inBrowser || !submittedAt) return;
    let cancelled = false;
    gradeMyAttempt(caseId, JSON.stringify(attempt)).then(
      (value) => !cancelled && setResponse({ for: submittedAt, value }),
      // Offline, a server error, or a page from before the site's last update: refreshing asks again.
      () => !cancelled && setFailedFor(submittedAt),
    );
    return () => {
      cancelled = true;
    };
  }, [inBrowser, caseId, attempt, submittedAt]);

  // Once graded, save a summary to the signed-in student's account.
  const graded = response && response.for === submittedAt && response.value.ok ? response.value.result : null;
  useEffect(() => {
    if (!graded || !uid || !submittedAt) return;
    let cancelled = false;
    saveGradedAttempt(uid, graded, attempt, caseTitle).then(
      () => !cancelled && setSaved({ for: submittedAt, ok: true }),
      (error) => {
        console.error("Couldn't save the attempt:", describeError(error));
        if (!cancelled) setSaved({ for: submittedAt, ok: false });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [graded, uid, submittedAt, attempt, caseTitle]);
  const saveStatus: SaveStatus = !uid
    ? "guest"
    : saved?.for !== submittedAt
      ? "saving"
      : saved.ok
        ? "saved"
        : "failed";

  function tryAgain() {
    if (!window.confirm("Start this case again? These results will be cleared.")) return;
    reset();
    router.push(stepHref(caseId, "intro"));
  }

  if (!inBrowser) return <Status>Grading your work-up…</Status>;
  if (!submittedAt) {
    return (
      <Status>
        You haven&apos;t submitted this case yet.{" "}
        <Link href={stepHref(caseId, "workup")} className="text-blue-700 underline">
          Go to the work-up
        </Link>
      </Status>
    );
  }
  if (failedFor === submittedAt) {
    return (
      <Status>
        We couldn&apos;t grade your work-up just now. Your answers are kept.{" "}
        <button type="button" onClick={() => window.location.reload()} className="text-blue-700 underline">
          Refresh to try again
        </button>
      </Status>
    );
  }
  if (!response || response.for !== submittedAt) return <Status>Grading your work-up…</Status>;
  if (!response.value.ok) return <Status>We couldn&apos;t grade this attempt. Try the case again.</Status>;

  return <Results result={response.value.result} caseId={caseId} saveStatus={saveStatus} onTryAgain={tryAgain} />;
}

function Status({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
      {children}
    </p>
  );
}

function Results({
  result,
  caseId,
  saveStatus,
  onTryAgain,
}: {
  result: GradeResult;
  caseId: string;
  saveStatus: SaveStatus;
  onTryAgain: () => void;
}) {
  const { differentials, history, plan, chartChecks, exam, ruledOut, manner } = result;
  const first = differentials.slots[0];
  const headline =
    first.verdict === "correct"
      ? "Your #1 diagnosis was right."
      : first.verdict === "partial"
        ? "Your #1 diagnosis was close."
        : "Your #1 diagnosis missed this time.";

  return (
    <div className="flex flex-col gap-6">
      <section className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-semibold tabular-nums text-slate-900">{result.total}</span>
          <span className="text-lg text-slate-600">/ {result.max}</span>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h1 className="text-lg font-semibold text-slate-900">{headline}</h1>
          <dl className="grid gap-2 sm:grid-cols-3">
            {result.sections.map((s) => (
              <div key={s.id} className="flex flex-col gap-1">
                <dt className="flex justify-between text-sm text-slate-600">
                  <span>{s.label}</span>
                  <span className="tabular-nums text-slate-800">
                    {s.score}/{s.max}
                  </span>
                </dt>
                <dd className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${(s.score / s.max) * 100}%` }} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col">
          <button
            onClick={onTryAgain}
            className="whitespace-nowrap rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Try this case again
          </button>
          <Link
            href={stepHref(caseId, "workup")}
            className="whitespace-nowrap rounded-xl border border-slate-300 px-4 py-2 text-center text-sm text-slate-700 hover:border-slate-400"
          >
            Review your work-up
          </Link>
        </div>
      </section>

      <SaveNote status={saveStatus} />

      {result.usedPracticeMode && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          You used practice mode, so the history checklist was visible. Try the case again without it to test yourself.
        </p>
      )}

      {result.testResults.length > 0 && (
        <Card title="Your test results are back">
          <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.testResults.map((t) => (
              <li key={t.id} className="flex min-w-0 flex-col gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{t.label}</h3>
                <TestResult test={t} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
        <Card title="Diagnosis">
          <p className="text-slate-700">
            The diagnosis: <span className="font-semibold text-slate-900">{differentials.answer.label}</span>
          </p>
          <SourceNote source={differentials.answer.source} />
          <ol className="flex flex-col gap-3">
            {differentials.slots.map((s) => (
              <li key={s.rank} className="flex gap-3">
                <Mark good={GOOD.includes(s.verdict)} partial={s.verdict === "partial"} />
                <div className="flex min-w-0 flex-col">
                  <span className="text-slate-900">
                    #{s.rank} {s.entered}
                  </span>
                  {s.matchedLabel && s.matchedLabel.toLowerCase() !== s.entered.toLowerCase() && (
                    <span className="text-xs text-slate-600">Read as: {s.matchedLabel}</span>
                  )}
                  <span className="text-sm text-slate-600">{VERDICT_TEXT[s.verdict]}</span>
                </div>
                <span className="ml-auto shrink-0 text-sm tabular-nums text-slate-600">+{s.points}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-3">
            <h3 className="flex justify-between text-sm font-medium text-slate-800">
              Findings that support it <span className="tabular-nums text-slate-600">+{differentials.findings.points}</span>
            </h3>
            {differentials.findings.mentioned.length > 0 && (
              <p className="text-sm text-slate-700">You named: {differentials.findings.mentioned.join(", ")}.</p>
            )}
            {differentials.findings.notMentioned.length > 0 && (
              <p className="text-sm text-slate-600">Also supports it: {differentials.findings.notMentioned.join(", ")}.</p>
            )}
          </div>
        </Card>

        <Card title="Work-up plan">
          <ul className="flex flex-col gap-3">
            {[...plan.ordered.map((t) => ({ ...t, done: true })), ...plan.missed.map((t) => ({ ...t, done: false }))].map(
              (t) => (
                <li key={t.testId} className="flex gap-3">
                  <Mark good={t.done} />
                  <div className="flex flex-col">
                    <span className="text-slate-900">
                      {t.label}
                      {!t.done && <span className="text-sm text-slate-600"> (not ordered)</span>}
                    </span>
                    <span className="text-sm text-slate-600">{t.why}</span>
                    <SourceNote source={t.source} />
                  </div>
                </li>
              ),
            )}
          </ul>
          {plan.extra.length > 0 && (
            <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">
              You also ordered {plan.extra.map((t) => t.label).join(", ")}. Extra tests don&apos;t cost points here, but
              in practice each one adds cost, time and the chance of a misleading result.
            </p>
          )}
          {plan.note && <p className="text-sm text-slate-600">Your plan note: {plan.note}</p>}
        </Card>

        <Card title="Chart checks">
          <p className="text-sm text-slate-600">
            The chart was wrong in {chartChecks.length === 1 ? "one place" : `${chartChecks.length} places`}. Asking
            the patient is how you catch it.
          </p>
          <ul className="flex flex-col gap-3">
            {chartChecks.map((g) => (
              <li key={g.label} className="flex gap-3">
                <Mark good={g.caught} />
                <div className="flex flex-col">
                  <span className="text-slate-900">{g.label}</span>
                  <span className="text-sm text-slate-600">
                    {g.caught ? "You caught this by asking. " : "Missed. "}
                    {g.why}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        </div>

        <Card title={`History (${history.covered.length} of ${history.covered.length + history.missed.length} key topics)`}>
          {history.missed.length === 0 ? (
            <p className="text-slate-700">You covered every key topic.</p>
          ) : (
            <>
              <p className="text-sm text-slate-600">What you didn&apos;t ask about, and why it matters:</p>
              <ul className="flex flex-col gap-3">
                {history.missed.map((m) => (
                  <li key={m.id} className="flex gap-3">
                    <Mark good={false} />
                    <div className="flex flex-col">
                      <span className="text-slate-900">
                        {m.label} <span className="text-xs text-slate-600">{m.category}</span>
                      </span>
                      <span className="text-sm text-slate-600">{m.why}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {history.covered.length > 0 && (
            <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">
              Covered: {history.covered.map((h) => h.label).join(", ")}.
            </p>
          )}
        </Card>
      </div>

      {(exam || ruledOut.length > 0 || manner.length > 0) && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-slate-900">
            More feedback <span className="text-sm font-normal text-slate-600">(doesn&apos;t change your score)</span>
          </h2>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {exam && (
              <Card title="Physical exam">
                <p className="text-sm text-slate-600">{exam.takeaway}</p>
                <ul className="flex flex-col gap-3">
                  {exam.done.map((e) => (
                    <Line key={e.id} good title={e.label} text={`${e.finding} ${e.why}`} />
                  ))}
                  {exam.missed.map((e) => (
                    <Line key={e.id} good={false} title={`${e.label} (not done)`} text={e.why} />
                  ))}
                </ul>
              </Card>
            )}
            <div className="flex flex-col gap-6">
              {ruledOut.length > 0 && (
                <Card title="What the “no” answers tell you">
                  <p className="text-sm text-slate-600">
                    These are called pertinent negatives: what the patient doesn&apos;t have makes other causes less likely.
                  </p>
                  <ul className="flex flex-col gap-3">
                    {ruledOut.map((r) => (
                      <Line
                        key={r.label}
                        good={r.asked}
                        title={r.asked ? r.label : `${r.label} (not asked)`}
                        text={r.asked ? `“${r.answer}” Makes ${r.against} less likely.` : `The answer would have made ${r.against} less likely.`}
                      />
                    ))}
                  </ul>
                </Card>
              )}
              {manner.length > 0 && (
                <Card title="How you talked to the patient">
                  <ul className="flex flex-col gap-3">
                    {manner.map((m) => (
                      <Line key={m.label} good={m.done} title={m.done ? m.label : `${m.label} (not this time)`} text={m.why} />
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      <Card title="Key teaching points">
        <ul className="flex list-disc flex-col gap-2 pl-5 text-slate-700 marker:text-blue-600">
          {result.teachingPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function SaveNote({ status }: { status: SaveStatus }) {
  const text: Record<SaveStatus, ReactNode> = {
    saving: "Saving to your attempts…",
    saved: (
      <>
        Saved to{" "}
        <Link href="/attempts" className="text-blue-700 underline">
          My attempts
        </Link>
        .
      </>
    ),
    failed: "We couldn't save this attempt to your account. Your results are still here.",
    guest: "Guest mode: this attempt isn't saved. Sign in with Google to keep a history of your attempts.",
  };
  return (
    <p role="status" className="-mt-3 text-sm text-slate-600">
      {text[status]}
    </p>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Line({ good, title, text }: { good: boolean; title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <Mark good={good} />
      <div className="flex min-w-0 flex-col">
        <span className="text-slate-900">{title}</span>
        <span className="text-sm text-slate-600">{text}</span>
      </div>
    </li>
  );
}

/** A check, half-circle or cross in a circle; the text beside it says the same in words. */
function Mark({ good, partial = false }: { good: boolean; partial?: boolean }) {
  const [symbol, style] = good
    ? ["✓", "border-emerald-500 bg-emerald-50 text-emerald-700"]
    : partial
      ? ["½", "border-amber-500 bg-amber-50 text-amber-700"]
      : ["✕", "border-red-300 bg-red-50 text-red-600"];
  return (
    <span
      aria-hidden
      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${style}`}
    >
      {symbol}
    </span>
  );
}

function SourceNote({ source }: { source: Source }) {
  return <span className="text-xs text-slate-600">Source: {SOURCE_LABELS[source]}</span>;
}
