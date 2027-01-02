// What we keep about a visitor, who else sees it, and how to get it deleted,
// plus our accessibility goal. Keep it true: if the app starts saving or
// sending something new, change this page (and its date) in the same pull request.

import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/ui/site-header";

export const metadata: Metadata = {
  title: "Privacy and accessibility · Clinical Reasoning Engine",
};

const LAST_CHANGED = "January 2, 2027";
/** Where people can reach the team. Public, so the page tells them not to post personal details. */
const CONTACT = "https://github.com/Clinical-Reasoning-Engine/clinical-reasoning-engine/issues";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="text-blue-700 underline">
      {children}
    </a>
  );
}

const LIST = "flex list-disc flex-col gap-2 pl-5";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 text-slate-700 sm:px-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold text-slate-900">Privacy and accessibility</h1>
          <p className="text-sm">Last changed {LAST_CHANGED}</p>
          <p>
            This is a student project at CSU Northridge. We keep as little as we can, we don&apos;t sell or share it for
            advertising, and the app has no ads or analytics trackers.
          </p>
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
            Every patient here is made up or comes from a public, de-identified dataset. Never type anything about a real patient.
          </p>
        </div>

        <Section title="What we keep">
          <ul className={LIST}>
            <li>
              <strong>Your Google account basics.</strong> When you sign in, Google Firebase keeps your name, email address,
              profile photo link and when you signed in. We never see your Google password.
            </li>
            <li>
              <strong>Your practice results.</strong> For each case you submit: the case, your score, your #1 diagnosis, whether
              you used practice mode and the time. In the app, only you can see them. The team can see them in Firebase.
            </li>
            <li>
              <strong>Your work in progress.</strong> Questions, tests and answers for the case you&apos;re on stay in your
              browser tab until you close it. They are sent to our server to be graded, and only the results above are saved.
            </li>
            <li>
              <strong>Staying signed in.</strong> Firebase keeps your sign-in in this browser&apos;s storage until you sign out.
              We also use browser storage for your work in progress and
              your light or dark mode choice, never for ads or tracking.
            </li>
          </ul>
        </Section>

        <Section title="Who else handles it">
          <ul className={LIST}>
            <li>
              <strong>Groq</strong> (AI service) gets the question you type and up to two earlier ones, so the patient can
              understand you. We don&apos;t send your name or email. Our server also remembers recent questions for a while,
              without your name, so it doesn&apos;t ask Groq twice. See <Out href="https://console.groq.com/docs/your-data">how Groq handles data</Out>.
            </li>
            <li>
              <strong>Google Firebase</strong> runs sign-in and stores your results. See{" "}
              <Out href="https://firebase.google.com/support/privacy">Firebase&apos;s privacy information</Out>.
            </li>
            <li>
              <strong>Vercel</strong> hosts the site and, like any web host, handles technical details such as your IP address.
              See <Out href="https://vercel.com/legal/privacy-policy">Vercel&apos;s privacy policy</Out>.
            </li>
          </ul>
          <p>
            The app doesn&apos;t follow you across other websites, so it works the same whether or not your browser sends a
            &ldquo;Do Not Track&rdquo; signal.
          </p>
        </Section>

        <Section title="See or delete your data">
          <p>
            Your saved results are under <Link href="/attempts" className="text-blue-700 underline">My attempts</Link>. To have
            your account and results deleted, or to ask anything else, <Out href={CONTACT}>open an issue on our GitHub page</Out>.
            Issues are public, so don&apos;t put your email or other personal details in one. Just ask, and we&apos;ll arrange a
            private way to finish.
          </p>
          <p>If we change what we keep or who handles it, we&apos;ll update this page and the date at the top.</p>
        </Section>

        <Section title="Accessibility">
          <p>
            We want everyone to be able to use this app, and we aim for the Web Content Accessibility Guidelines (WCAG) 2.1,
            Level AA. An automatic check runs on our main pages before each change goes live. Nobody has tested the whole app with a
            screen reader yet, so some things may still be hard to use.
          </p>
          <p>
            If something gets in your way, <Out href={CONTACT}>tell us on GitHub</Out>: which page, and what happened.
          </p>
        </Section>
      </main>
    </>
  );
}
