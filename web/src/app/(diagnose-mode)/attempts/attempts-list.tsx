"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/ui/auth/auth-provider";
import { clearSavedAttempt } from "@/ui/diagnose/attempt-provider";
import { listMyAttempts, type AttemptRecord } from "@/services/attempts";
import { describeError } from "@/shared/layer-error";
import type { SlotVerdict } from "@/domain/diagnose/grade";
import { stepHref } from "@/domain/diagnose/steps";

const FIRST_VERDICT: Partial<Record<SlotVerdict, string>> = {
  correct: "#1 right",
  partial: "#1 close",
};

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

type Loaded = { for: string; records: AttemptRecord[] } | { for: string; error: true };

export function AttemptsList() {
  const { student } = useAuth();
  const uid = student?.uid ?? null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    listMyAttempts(uid).then(
      (records) => !cancelled && setLoaded({ for: uid, records }),
      (error) => {
        console.error("Couldn't load attempts:", describeError(error));
        if (!cancelled) setLoaded({ for: uid, error: true });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (!uid) {
    return (
      <Note>
        You&apos;re using guest mode, so attempts aren&apos;t saved. Sign in with Google to keep a history of your
        attempts.
      </Note>
    );
  }
  if (!loaded || loaded.for !== uid) return <Note>Loading your attempts…</Note>;
  if ("error" in loaded) return <Note>We couldn&apos;t load your attempts. Refresh the page to try again.</Note>;
  if (loaded.records.length === 0) {
    return (
      <Note>
        No attempts yet. Finish a case and your score will show up here.{" "}
        <Link href="/#cases" className="text-blue-700 underline">
          Pick a case
        </Link>
      </Note>
    );
  }

  return (
    <ol className="flex flex-col gap-3">
      {loaded.records.map((r) => (
        <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-1 sm:w-24">
            <span className="text-3xl font-semibold tabular-nums text-slate-900">{r.total}</span>
            <span className="text-sm text-slate-500">/ {r.max}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-medium text-slate-900">{r.caseTitle}</span>
            <span className="text-sm text-slate-600">
              {formatDate(r.submittedAt)} · Your #1: {r.firstDiagnosis.entered}
              {FIRST_VERDICT[r.firstDiagnosis.verdict] ? ` (${FIRST_VERDICT[r.firstDiagnosis.verdict]})` : ""}
            </span>
            <span className="text-xs text-slate-500">
              {r.sections.map((s) => `${s.label} ${s.score}/${s.max}`).join(" · ")}
              {r.usedPracticeMode ? " · Practice mode" : ""}
            </span>
          </div>
          <Link
            href={stepHref(r.caseId, "intro")}
            onClick={() => clearSavedAttempt(r.caseId)}
            className="self-start whitespace-nowrap rounded-xl border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:border-slate-400 sm:self-center"
          >
            Try again
          </Link>
        </li>
      ))}
    </ol>
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "Unknown date" : dateFormat.format(date);
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-700">{children}</p>;
}
