// Portraits of our patients. Drawn by us as SVG: nobody real, and no image
// files to load. mood changes the brows, eyes and mouth.

import type { PortraitId } from "@/domain/diagnose/case-types";
import type { Mood } from "@/domain/diagnose/persona";

/** Daniel Ortiz: late 50s, graying hair and stubble, work vest. Sweaty and pale. */
function Daniel({ mood }: { mood: Mood }) {
  const worried = mood === "worried";
  return (
    <>
      <rect width="120" height="120" fill="#dbeafe" />
      {/* shirt and work vest */}
      <path d="M10 120c2-20 20-29 50-29s48 9 50 29z" fill="#475569" />
      <path d="M22 120c1-14 8-22 20-26l9 26zM98 120c-1-14-8-22-20-26l-9 26z" fill="#ea580c" />
      <path d="M31 120c0-10 3-18 8-22l5-1c-4 6-6 13-6 23zM89 120c0-10-3-18-8-22l-5-1c4 6 6 13 6 23z" fill="#fde68a" />
      {/* neck and ears */}
      <path d="M47 76h26v17c-4 7-22 7-26 0z" fill="#c98f6b" />
      <ellipse cx="33" cy="57" rx="5" ry="8" fill="#d9a17c" />
      <ellipse cx="87" cy="57" rx="5" ry="8" fill="#d9a17c" />
      {/* face, with stubble */}
      <path d="M35 46c0-18 10-27 25-27s25 9 25 27v14c0 17-12 28-25 28S35 77 35 60z" fill="#e6b38f" />
      <path d="M35 60c3 4 5 7 8 8 6-3 11-4 17-4s11 1 17 4c3-1 5-4 8-8 0 17-12 28-25 28S35 77 35 60z" fill="#8b7768" opacity=".38" />
      {/* graying hair */}
      <path d="M33 52c-3-24 9-38 28-38s29 13 26 38l-4-2c0-8-2-14-6-18-9 3-25 4-34 0-4 4-6 10-6 18z" fill="#4b4640" />
      <path d="M33 52c-1-8 0-15 2-21 1 5 2 8 2 19zM87 52c1-8 0-15-2-21-1 5-2 8-2 19z" fill="#a8a29e" />
      {/* brows: raised and pinched when worried */}
      <g stroke="#3f3a35" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d={worried ? "M43 48l11-4" : "M43 46q5-3 11-1"} />
        <path d={worried ? "M77 48l-11-4" : "M77 46q-5-3-11-1"} />
      </g>
      {worried && <path d="M57 40v5M62 40v5" stroke="#b97f5c" strokeWidth="1.5" strokeLinecap="round" />}
      {/* eyes */}
      <ellipse cx="49" cy="54" rx="4.4" ry={worried ? 3.6 : 3} fill="#fff" />
      <ellipse cx="71" cy="54" rx="4.4" ry={worried ? 3.6 : 3} fill="#fff" />
      <circle cx="49.5" cy="54.3" r="2.2" fill="#3b2a20" />
      <circle cx="70.5" cy="54.3" r="2.2" fill="#3b2a20" />
      <path d="M45 60q4 2 8 0M67 60q4 2 8 0" stroke="#b97f5c" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {/* nose and mouth */}
      <path d="M60 54l-4 11q4 3 8 0" stroke="#b97f5c" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={worried ? "M51 77q9-6 18 0" : "M51 75q9 2 18-1"} stroke="#7c3f2c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* sweat */}
      <g fill="#7dd3fc">
        <path d="M40 35q-3 5 0 6.500q3-1.500 0-6.500z" />
        <path d="M81 41q-3 5 0 6.500q3-1.500 0-6.500z" />
        {worried && <path d="M77 29q-3 5 0 6.500q3-1.500 0-6.500z" />}
      </g>
    </>
  );
}

const PORTRAITS: Record<PortraitId, typeof Daniel> = { daniel: Daniel };

/** label describes the picture for screen readers; leave it out where the text beside it already does. */
export function Portrait({ id, mood = "worried", label, className }: { id: PortraitId; mood?: Mood; label?: string; className?: string }) {
  const Drawing = PORTRAITS[id];
  return (
    <svg viewBox="0 0 120 120" className={className} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <Drawing mood={mood} />
    </svg>
  );
}
