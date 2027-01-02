"use client";

// The light/dark button in every header. The theme lives on <html>, not in
// React, so this reads it from there. The server can't know it and assumes light.

import { useSyncExternalStore } from "react";

import { currentTheme, setTheme, watchTheme } from "./theme";

export function ThemeToggle() {
  const dark = useSyncExternalStore(watchTheme, currentTheme, () => "light") === "dark";
  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-300 text-slate-800 hover:border-slate-400"
    >
      {/* Shows where the button takes you: a sun in the dark, a moon in the light. */}
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {dark ? (
          <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.600L19 19M5 19l1.4-1.400M17.6 6.400L19 5" />
        ) : (
          <path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z" />
        )}
      </svg>
    </button>
  );
}
