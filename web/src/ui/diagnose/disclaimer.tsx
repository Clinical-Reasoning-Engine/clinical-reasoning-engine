// Shown at the bottom of every Diagnose-mode page. Keep this visible: the app
// has no medical review, and the Gemini terms forbid medical-advice use.

import Link from "next/link";

export function Disclaimer() {
  return (
    <footer className="mx-auto w-full max-w-7xl px-4 pb-6 pt-2 text-xs text-slate-600 sm:px-6">
      <strong className="font-semibold text-slate-700">Educational simulation, not medical advice.</strong> Cases marked
      &ldquo;based on a real record&rdquo; contain information from the{" "}
      <a className="underline" href="https://physionet.org/content/mimic-iv-demo/2.2/">
        MIMIC-IV Clinical Database Demo
      </a>{" "}
      (Johnson et al., 2023, PhysioNet), made available under the{" "}
      <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/">
        Open Database License (ODbL)
      </a>
      . Synthetic cases are written entirely by the team. Patient names, histories and replies are made up.{" "}
      <Link className="underline" href="/privacy">
        Privacy and accessibility
      </Link>{" "}
      · <Link className="underline" href="/terms">
        Terms
      </Link>
    </footer>
  );
}
