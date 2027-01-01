import type { Metadata } from "next";
import Link from "next/link";

import { CaseSimulator } from "./case-simulator";

export const metadata: Metadata = {
  title: "Sepsis case · Clinical Reasoning Engine",
};

export default function SepsisCasePage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-blue-700">
            <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-blue-600 text-xs font-bold text-white">
              +
            </span>
            Clinical Reasoning Engine
          </Link>
          <span className="text-sm text-slate-600">Manage mode (preview)</span>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1">
        <CaseSimulator />
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-xs text-slate-600">
        Educational simulation, not medical advice. Vitals and labs contain information from the{" "}
        <a className="underline" href="https://physionet.org/content/mimic-iv-demo/2.2/">
          MIMIC-IV Clinical Database Demo
        </a>{" "}
        (Johnson et al., 2023, PhysioNet), made available under the{" "}
        <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/">
          Open Database License (ODbL)
        </a>
        . The patient story and replies are written by the team.{" "}
        <Link className="underline" href="/privacy">
          Privacy and accessibility
        </Link>{" "}
        · <Link className="underline" href="/terms">
          Terms
        </Link>
      </footer>
    </div>
  );
}
