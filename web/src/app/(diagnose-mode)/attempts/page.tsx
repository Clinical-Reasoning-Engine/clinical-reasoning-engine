// My attempts (MVP-12): every graded attempt saved to the signed-in student's
// account, newest first. The list itself is loaded in the browser from
// Firestore (attempts-list.tsx); this page is just the frame.

import type { Metadata } from "next";
import Link from "next/link";

import { RequireAuth } from "@/ui/auth/require-auth";
import { UserBar } from "@/ui/auth/user-bar";
import { Disclaimer } from "@/ui/diagnose/disclaimer";

import { AttemptsList } from "./attempts-list";

export const metadata: Metadata = {
  title: "My attempts · Clinical Reasoning Engine",
};

export default function MyAttemptsPage() {
  return (
    <>
      <RequireAuth>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="truncate text-sm font-semibold text-slate-800 hover:text-slate-900">
              Clinical Reasoning Engine
            </Link>
            <UserBar />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-8 sm:px-6">
          <h1 className="text-2xl font-semibold text-slate-900">My attempts</h1>
          <AttemptsList />
        </main>
      </RequireAuth>
      <Disclaimer />
    </>
  );
}
