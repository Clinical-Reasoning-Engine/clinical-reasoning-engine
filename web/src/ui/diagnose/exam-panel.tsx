"use client";

// The physical exam (SCRUM-48). Pick a part of the body on the figure, then
// what to do there; the finding shows up underneath. The buttons are real
// buttons beside a drawing, so they work with a keyboard too. Listening to the
// heart plays a heartbeat (heart-sound.ts), which the words below it describe.

import { useEffect, useRef, useState } from "react";

import { examine } from "@/domain/diagnose/attempt";
import type { ExamRegion } from "@/domain/diagnose/case-types";
import type { VisibleExamItem } from "@/services/cases";

import { useAttempt } from "./attempt-provider";
import { BodyFigure } from "./body-figure";
import { playHeartbeat } from "./heart-sound";

/** Where each button sits beside the figure. */
const SPOTS: Record<ExamRegion, string> = {
  Overall: "right-[12%] top-0",
  Neck: "left-[8%] top-[13%]",
  Heart: "right-0 top-[24%]",
  Lungs: "left-0 top-[25%]",
  "Chest wall": "left-0 top-[37%]",
  Belly: "left-[3%] top-[49%]",
  "Arms & legs": "right-0 top-[68%]",
};

export function ExamPanel({ items, heartRate, locked }: { items: VisibleExamItem[]; heartRate: number; locked: boolean }) {
  const { attempt, update } = useAttempt();
  const regions = (Object.keys(SPOTS) as ExamRegion[]).filter((r) => items.some((i) => i.region === r));
  const [region, setRegion] = useState<ExamRegion>(regions[0]);
  const [playing, setPlaying] = useState(false);
  const stopSound = useRef<() => void>(() => {});
  // Leaving the page stops the heartbeat.
  useEffect(() => () => stopSound.current(), []);

  const done = (id: string) => attempt.examined.includes(id);
  const count = items.filter((i) => done(i.id)).length;

  function play(beatsPerMinute: number) {
    stopSound.current();
    setPlaying(true);
    stopSound.current = playHeartbeat(beatsPerMinute, () => setPlaying(false));
  }

  function pick(next: ExamRegion) {
    stopSound.current();
    setRegion(next);
  }

  function doExam(item: VisibleExamItem) {
    if (done(item.id)) return;
    update((a) => examine(a, item.id));
    if (item.sound) play(item.sound.beatsPerMinute);
  }

  return (
    <section id="exam" aria-label="Physical exam" className="flex flex-col gap-3">
      <div role="group" aria-label="Part of the body" className="relative mx-auto h-[26rem] w-full max-w-[25rem]">
        <div aria-hidden="true" className="exam-glow absolute inset-0" />
        <div className="absolute inset-x-0 inset-y-1">
          <BodyFigure region={region} beating={playing} beatsPerMinute={heartRate} />
        </div>
        {regions.map((r) => {
          const here = items.filter((i) => i.region === r);
          const doneHere = here.filter((i) => done(i.id)).length;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={region === r}
              onClick={() => pick(r)}
              className={
                `absolute ${SPOTS[r]} min-h-11 whitespace-nowrap rounded-full border px-3.5 text-sm font-semibold ` +
                (region === r ? "border-blue-600 bg-blue-600 text-white" : "border-blue-600 bg-background text-slate-900 hover:bg-blue-50")
              }
            >
              {doneHere === here.length && <span aria-hidden="true">✓ </span>}
              {r}
              <span className="sr-only">
                : {doneHere} of {here.length} done
              </span>
            </button>
          );
        })}
      </div>

      <ul aria-label={region} className="flex flex-col">
        {items
          .filter((i) => i.region === region)
          .map((i) => (
            <li key={i.id} className="flex flex-col gap-1 border-t border-slate-200 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-slate-900">{i.label}</p>
                {/* Stays a button once done, so keyboard users keep their place. */}
                <button
                  type="button"
                  onClick={() => doExam(i)}
                  disabled={locked && !done(i.id)}
                  aria-disabled={done(i.id)}
                  className={
                    "min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold " +
                    (done(i.id) ? "cursor-default text-emerald-800" : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40")
                  }
                >
                  {done(i.id) ? "✓ Done" : "Examine"}
                  <span className="sr-only"> {i.label}</span>
                </button>
              </div>
              {/* Always here, so a screen reader reads the finding out when it arrives. */}
              <div role="status">{done(i.id) && <p className="text-lg leading-snug text-slate-900">{i.finding}</p>}</div>
              {i.sound && done(i.id) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                  <button
                    type="button"
                    onClick={() => (playing ? stopSound.current() : play(i.sound!.beatsPerMinute))}
                    className="min-h-11 rounded-full border border-blue-600 px-4 text-sm font-semibold text-slate-900 hover:bg-blue-50"
                  >
                    {playing ? "Mute" : "Play the heartbeat"}
                  </button>
                  <p className="min-w-0 flex-1 basis-48 text-sm text-slate-600">In words: {i.sound.words}</p>
                </div>
              )}
            </li>
          ))}
      </ul>

      {count > 0 && (
        <details className="text-sm text-slate-700">
          <summary className="min-h-11 cursor-pointer py-2 font-medium text-slate-800">All your exam findings ({count})</summary>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {items
              .filter((i) => done(i.id))
              .map((i) => (
                <li key={i.id}>
                  <span className="font-medium">{i.label}:</span> {i.finding}
                </li>
              ))}
          </ul>
        </details>
      )}
    </section>
  );
}
