"use client";

// Free-text history taking. The student types any question; askPatient()
// matches it to the case's history items (rule-based for now, an LLM later).

import { useState } from "react";

import { askedItemIds, offTopicCount } from "@/domain/diagnose/attempt";
import type { HistoryItem } from "@/domain/diagnose/case-types";
import { askPatient } from "@/domain/diagnose/history";

import { useAttempt } from "./attempt-provider";

export function HistoryChat({
  history,
  locked,
  patientName,
  intro,
}: {
  history: HistoryItem[];
  locked: boolean;
  patientName: string;
  intro: string;
}) {
  // Replies from the patient show their first name; relatives keep their role ("Daughter").
  const speakerName = (speaker: string) => (speaker === "Patient" ? patientName.split(" ")[0] : speaker);
  const { attempt, update } = useAttempt();
  const [question, setQuestion] = useState("");

  function ask(e: React.FormEvent) {
    e.preventDefault();
    const text = question.trim();
    if (!text) return;
    const reply = askPatient(history, text, offTopicCount(attempt));
    update((a) => ({
      ...a,
      asked: [...a.asked, { question: text, reply: reply.text, speaker: reply.speaker, itemId: reply.matched ? reply.item.id : null }],
    }));
    setQuestion("");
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
        {attempt.asked.length === 0 && <p className="text-slate-500">{intro}</p>}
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
      </div>
      <form onSubmit={ask} className="flex gap-2">
        <label htmlFor="history-question" className="sr-only">
          Your question
        </label>
        <input
          id="history-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={locked}
          autoComplete="off"
          placeholder={locked ? "Submitted: the work-up is locked" : "Ask a question, e.g. When did this start?"}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={locked || !question.trim()}
          className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
        >
          Ask
        </button>
      </form>
      <p className="text-xs text-slate-500">
        Replies come from a keyword matcher, so unusual phrasing may not be understood yet. Try rewording.
      </p>
    </div>
  );
}
