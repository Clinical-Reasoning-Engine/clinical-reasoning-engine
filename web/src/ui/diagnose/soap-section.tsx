// One part of the Work-up page: S, O, A or P, with its letter and full name.

import type { ReactNode } from "react";

export function SoapSection({
  id,
  name,
  about,
  className = "",
  children,
}: {
  id: string;
  name: string;
  about: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className={`flex min-w-0 flex-col gap-4 ${className}`}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-amber-500 text-2xl font-semibold text-background">
          {name[0]}
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-xl font-semibold leading-tight text-slate-900">
            {name}
          </h2>
          <p className="text-sm text-slate-600">{about}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
