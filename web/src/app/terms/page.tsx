// The rules for using the site, in plain words. Written by the team, not by a lawyer.

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms · Clinical Reasoning Engine",
};

const RULES: [title: string, text: string][] = [
  [
    "It's for learning, not for care",
    "Every patient is a simulation. No clinician has reviewed the cases yet, so they can be wrong. Never use this site to diagnose or treat anyone, including yourself. If you need medical help, contact a doctor. In an emergency, call your local emergency number (911 in the US).",
  ],
  [
    "Keep real people out of it",
    "Don't type anything about a real patient, or your own health or other personal details.",
  ],
  [
    "Use it fairly",
    "Don't use scripts or bots, try to get around the limits, break into the site or other people's accounts, or overload it. We may limit or remove accounts that do.",
  ],
  [
    "It's a student project",
    "The site is free and comes as it is, without any guarantee that it's correct, always available or keeps your saved results. As far as the law allows, the team isn't responsible for losses that come from using it.",
  ],
  ["Your age", "You need to be at least 13 to sign in."],
  ["If these terms change", "We'll update this page and the date at the top."],
];

export default function TermsPage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 text-slate-700 sm:px-6">
      <Link href="/" className="self-start text-sm font-semibold text-blue-700 underline">
        Clinical Reasoning Engine home
      </Link>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-slate-900">Terms</h1>
        <p className="text-sm">Last changed December 31, 2026</p>
        <p>
          This site is made by The Operators, a team of computer science students at CSU Northridge. It isn&apos;t an official
          CSUN service. By using it, you agree to the following.
        </p>
      </div>
      {RULES.map(([title, text]) => (
        <section key={title} className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p>
        See also{" "}
        <Link href="/privacy" className="text-blue-700 underline">
          what we keep about you
        </Link>
        .
      </p>
    </main>
  );
}
