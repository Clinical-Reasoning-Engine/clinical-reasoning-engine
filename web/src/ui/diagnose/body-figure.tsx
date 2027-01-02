// The body the student examines: an outline with ribs, lungs and a heart, and a
// stethoscope that moves to the part being listened to. Drawing only; the
// buttons are in exam-panel.tsx.

import type { ExamRegion } from "@/domain/diagnose/case-types";

/** Where the stethoscope (or the hand) goes, in the drawing's own units. */
const TOUCH: Record<ExamRegion, { x: number; y: number }> = {
  Overall: { x: 100, y: 32 },
  Neck: { x: 109, y: 62 },
  Heart: { x: 122, y: 134 },
  Lungs: { x: 78, y: 112 },
  "Chest wall": { x: 100, y: 140 },
  Belly: { x: 100, y: 186 },
  "Arms & legs": { x: 163, y: 172 },
};
const LISTENING: ExamRegion[] = ["Neck", "Heart", "Lungs"];

export function BodyFigure({ region, beating, beatsPerMinute }: { region: ExamRegion; beating: boolean; beatsPerMinute: number }) {
  const { x, y } = TOUCH[region];
  const move = { transform: `translate(${x}px, ${y}px)` };
  return (
    <svg aria-hidden="true" viewBox="0 0 200 360" className="h-full w-full overflow-visible">
      <g fill="#f2cdae" stroke="var(--figure-outline)" strokeWidth="1.6" strokeLinejoin="round">
        <circle cx="100" cy="32" r="23" />
        <path d="M89 53h22v13c13 5 27 7 36 13 8 6 10 16 12 29l13 72c1 8-10 11-13 3l-20-64-4 20 4 62c1 12 0 22-2 34l-9 100c-1 9-17 9-18 0l-8-105h-4l-8 105c-1 9-17 9-18 0l-9-100c-2-12-3-22-2-34l4-62-4-20-20 64c-3 8-14 5-13-3l13-72c2-13 4-23 12-29 9-6 23-8 36-13z" />
      </g>
      {/* lungs: they breathe while you examine them */}
      <path
        className={region === "Lungs" ? "body-breathe" : undefined}
        d="M84 90c-11 1-18 15-18 36 0 8 3 10 9 9 9-2 14-6 14-15V95c0-3-2-5-5-5zM117 90c11 1 18 15 18 36 0 8-3 10-9 9-9-2-14-6-14-15V95c0-3 2-5 5-5z"
        fill="#e3b393"
      />
      {/* collarbones, breastbone and ribs */}
      <path
        d="M97 76c-10 0-22 2-32 8M103 76c10 0 22 2 32 8M100 80v52M96 98c-12-2-22 1-28 8M96 112c-12-2-22 2-27 9M96 126c-11-1-19 4-23 10M104 98c12-2 22 1 28 8"
        fill="none"
        stroke="#ddae8a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        className={beating ? "body-beat" : undefined}
        style={{ animationDuration: `${60 / beatsPerMinute}s` }}
        d="M109 138c-15-10-20-18-17-26 3-7 12-8 17-1 5-6 15-5 17 3 2 9-5 16-17 24z"
        fill="#d8452b"
      />
      {LISTENING.includes(region) ? (
        <g className="body-touch" style={move}>
          <path d="M0 0c16-22 44-20 50-56 3-20-4-32-12-40" fill="none" stroke="var(--figure-tool)" strokeWidth="4" strokeLinecap="round" />
          <circle r="9" fill="#8fa7b5" stroke="var(--figure-tool)" strokeWidth="2.5" />
          <circle r="4" fill="#fff" />
        </g>
      ) : (
        <circle className="body-touch" style={move} r={region === "Overall" ? 28 : 13} fill="none" stroke={region === "Overall" ? "var(--figure-tool)" : "#0f2b3c"} strokeWidth="2.5" strokeDasharray="5 4" />
      )}
    </svg>
  );
}
