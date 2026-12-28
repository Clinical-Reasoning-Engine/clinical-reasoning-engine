"use client";

// Free-text history taking. The student types any question and the server
// answers as the patient (services/patient.ts). If the server can't be
// reached, the keyword patient answers right here in the browser.

import { unstable_isUnrecognizedActionError as isStalePageError } from "next/navigation";
import { useState } from "react";

import { askedItemIds, offTopicCount } from "@/domain/diagnose/attempt";
import type { HistoryItem } from "@/domain/diagnose/case-types";
import { askPatient, MAX_QUESTION_LENGTH, type PatientReply } from "@/domain/diagnose/history";

import { useAttempt } from "./attempt-provider";
import { StalePageNotice } from "./stale-page-notice";

export type AskAction = (
  caseId: string,
  question: string,
  offTopicCount: number,
) => Promise<{ ok: true; reply: PatientReply } | { ok: false }>;

export function HistoryChat({
  askAction,
  history,
  locked,
  patientName,
  intro,
}: {
  /** Asks the patient on the server. */
  askAction: AskAction;
  history: HistoryItem[];
  locked: boolean;
  patientName: string;
  intro: string;
}) {
  // Replies from the patient show their first name; relatives keep their role ("Daughter").
  const speakerName = (speaker: string) => (speaker === "Patient" ? patientName.split(" ")[0] : speaker);
  const { attempt, update } = useAttempt();
  const [question, setQuestion] = useState("");
  /** The question waiting for a reply, if any. */
  const [pending, setPending] = useState<string | null>(null);

  /** True once the server says this page is from before the site was last updated. */
  const [stale, setStale] = useState(false);

  /** The patient's reply, or null if the page is too old to ask. */
  async function getReply(text: string): Promise<PatientReply | null> {
    const count = offTopicCount(attempt);
    try {
      const response = await askAction(attempt.caseId, text, count);
      if (response.ok) return response.reply;
    } catch (error) {
      if (isStalePageError(error)) return null;
      // Offline or the server failed: use the keyword patient below.
    }
    return askPatient(history, text, count);
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const text = question.trim();
    if (!text || pending !== null) return;
    const askedBefore = attempt.asked.length;
    setPending(text);
    setQuestion("");
    const reply = await getReply(text);
    setPending(null);
    if (!reply) {
      setStale(true);
      setQuestion(text);
      return;
    }
    update((a) => {
      // Submitted or started over while waiting: this reply no longer belongs to the attempt.
      if (a.submission || a.asked.length !== askedBefore) return a;
      const itemId = reply.matched ? reply.item.id : null;
      return { ...a, asked: [...a.asked, { question: text, reply: reply.text, speaker: reply.speaker, itemId }] };
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Take a history</h2>
        <span className="text-xs text-slate-500">{askedItemIds(attempt).length} topics covered</span>
      </div>
      <div
        ref={(el) => {
          if (el) el.scrollTop = el.scrollHeight;
        }}
        className="flex h-[calc(100dvh-26rem)] min-h-80 flex-col gap-3 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-4 text-[15px] leading-relaxed"
        aria-live="polite"
      >
        {attempt.asked.length === 0 && pending === null && <p className="text-slate-500">{intro}</p>}
        {attempt.asked.map((q, i) => (
          <div key={i} className="flex flex-col gap-2">
            <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-blue-600 px-3 py-2 text-white">
              <span className="sr-only">You: </span>
              {q.question}
            </p>
            <p
              className={
                "max-w-[85%] self-start rounded-2xl rounded-bl-sm border px-3 py-2 " +
                (q.itemId ? "border-slate-200 bg-white text-slate-900" : "border-slate-200 bg-white italic text-slate-500")
              }
            >
              <span className="block text-xs font-semibold not-italic text-slate-500">{speakerName(q.speaker)}</span>
              {q.reply}
            </p>
          </div>
        ))}
        {pending !== null && (
          <div className="flex flex-col gap-2">
            <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-blue-600 px-3 py-2 text-white">
              <span className="sr-only">You: </span>
              {pending}
            </p>
            <p className="max-w-[85%] self-start rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-2 text-slate-500">
              <span className="sr-only">Waiting for a reply</span>
              <span aria-hidden="true" className="animate-pulse">
                …
              </span>
            </p>
          </div>
        )}
      </div>
      {stale && <StalePageNotice />}
      <form onSubmit={ask} className="flex gap-2">
        <label htmlFor="history-question" className="sr-only">
          Your question
        </label>
        <input
          id="history-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={locked}
          maxLength={MAX_QUESTION_LENGTH}
          autoComplete="off"
          placeholder={locked ? "Submitted: the work-up is locked" : "Ask a question, e.g. When did this start?"}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={locked || pending !== null || !question.trim()}
          className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
        >
          Ask
        </button>
      </form>
      <p className="text-xs text-slate-500">
        Your question may be sent to an AI service to work out what you mean, so don&apos;t type personal details.
      </p>
    </div>
  );
}
