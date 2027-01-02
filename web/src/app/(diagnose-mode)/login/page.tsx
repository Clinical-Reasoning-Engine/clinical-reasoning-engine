import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Disclaimer } from "@/ui/diagnose/disclaimer";
import { SiteHeader } from "@/ui/site-header";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in · Clinical Reasoning Engine",
};

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
        <div className="flex max-w-md flex-col gap-3 text-center">
          <p className="text-sm font-medium text-blue-700">Diagnose mode</p>
          <h1 className="text-4xl font-semibold text-slate-900">Sign in to start a case</h1>
          <p className="text-slate-700">
            Take a history, order tests, then commit to three ranked differentials and a work-up plan.
          </p>
        </div>
        {/* LoginForm reads ?next= from the URL, which Next.js needs inside a Suspense boundary. */}
        <Suspense fallback={<p className="text-sm text-slate-600">Loading…</p>}>
          <LoginForm />
        </Suspense>
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          <h2 className="font-semibold text-slate-900">Your privacy</h2>
          <p>
            Google handles your sign-in, and Google Firebase keeps your name, email and practice scores. Questions you type to
            a patient may go to an AI service (Groq). Never type anything about a real patient.{" "}
            <Link href="/privacy" className="text-blue-700 underline">
              What we keep and how to delete it
            </Link>
            . By signing in you agree to the{" "}
            <Link href="/terms" className="text-blue-700 underline">
              terms
            </Link>
            .
          </p>
        </div>
        <Disclaimer />
      </main>
    </>
  );
}
