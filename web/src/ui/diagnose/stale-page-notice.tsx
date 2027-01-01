// Shown when the site was updated while this page was open. The old page can't
// talk to the new server, and only a refresh fixes that. The attempt is in
// sessionStorage (attempt-provider.tsx), so it survives, with whatever is
// typed in the diagnosis form.

export function StalePageNotice() {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      <p className="min-w-0 flex-1">
        The site was just updated, so this page needs a refresh. Everything you&apos;ve done in this case is kept.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-xl bg-amber-900 px-4 py-2 font-semibold text-white hover:bg-amber-800"
      >
        Refresh
      </button>
    </div>
  );
}
