"use client";

// History tracker (MVP-4), folded away under the chat. By default it works like
// your notes: a topic shows up under its section only after you've asked about
// it, so it can't be read as a list of questions to ask. Practice mode shows
// the full checklist for beginners learning the structure; Results notes that
// it was used.

import { askedItemIds, setPracticeMode } from "@/domain/diagnose/attempt";
import type { HistoryItem } from "@/domain/diagnose/case-types";
import { CATEGORY_LABELS, trackerView } from "@/domain/diagnose/history";

import { useAttempt } from "./attempt-provider";

export function HistoryTracker({ history }: { history: HistoryItem[] }) {
  const { attempt, update } = useAttempt();
  const practice = attempt.practiceMode;
  const groups = trackerView(history, askedItemIds(attempt), practice).filter((g) => g.items.length > 0);
  // Greetings and kind words get an answer, but they aren't history topics.
  const topics = groups.reduce((sum, g) => sum + g.items.filter((i) => i.asked).length, 0);

  return (
    <details className="border-t border-slate-200 text-sm">
      <summary className="min-h-11 cursor-pointer py-2.5 font-medium text-slate-800">
        {practice ? "History checklist" : "Your history notes"} ({topics} {topics === 1 ? "topic" : "topics"})
      </summary>
      <div className="flex flex-col gap-3 pb-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-slate-700">
          <input
            type="checkbox"
            checked={practice}
            onChange={(e) => update((a) => setPracticeMode(a, e.target.checked))}
            className="size-5 shrink-0 accent-blue-600"
          />
          <span>
            Practice mode: show the full checklist
            {attempt.usedPracticeMode && <span className="block text-slate-600">Results will note that you used it.</span>}
          </span>
        </label>
        {groups.length === 0 && <p className="text-slate-600">Topics show up here as you ask about them.</p>}
        {groups.map((g) => (
          <section key={g.category} className="flex flex-col gap-1.5">
            <h3 className="font-medium text-slate-700">
              {CATEGORY_LABELS[g.category]}
              {practice && (
                <span className="font-normal text-slate-600">
                  {" "}
                  ({g.items.filter((i) => i.asked).length} of {g.items.length})
                </span>
              )}
            </h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {g.items.map((i) => (
                <li key={i.id} className={i.asked ? "text-slate-900" : "text-slate-600"}>
                  {i.asked ? "✓ " : ""}
                  {i.label}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}
