// The bar at the top of every page outside a case: the name (a link home), what
// the page adds (children), and the light/dark button. A case has its own header
// with the patient in it: app/(diagnose-mode)/diagnose/[caseId]/layout.tsx.

import Link from "next/link";

import { ThemeToggle } from "./theme/theme-toggle";

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-14 w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-900 hover:text-blue-700">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-md bg-blue-600 font-bold text-white">
            +
          </span>
          Clinical Reasoning Engine
        </Link>
        <div className="flex items-center gap-3">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
