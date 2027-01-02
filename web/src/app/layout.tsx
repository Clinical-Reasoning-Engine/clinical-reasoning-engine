import type { Metadata } from "next";
import { Geist_Mono, Lexend } from "next/font/google";
import { PICK_THEME } from "@/ui/theme/theme";

import "./globals.css";

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Clinical Reasoning Engine",
  description: "Practice diagnosing virtual patients: take a history, order tests and get graded feedback. A student project for education only, not medical advice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // PICK_THEME adds data-theme before React starts, so the two are allowed to differ.
      suppressHydrationWarning
      className={`${lexend.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Runs before anything is drawn, so a dark-mode page never flashes light first. */}
        <script dangerouslySetInnerHTML={{ __html: PICK_THEME }} />
      </head>
      <body className="min-h-full flex flex-col">
        {/* First Tab stop on every page: jumps past the header. Each page's <main> has id="main". */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-blue-800"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
