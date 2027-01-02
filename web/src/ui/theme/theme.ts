// Light or dark. The choice is one attribute on <html>, data-theme, and
// globals.css holds the two sets of colors.

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

/**
 * Runs in the page's <head>, before the first paint: the student's own choice if
 * they made one, otherwise what their device is set to. It's text, not a
 * function, because it has to run before the app's code has loaded.
 */
export const PICK_THEME = `(function () {
  var saved = null;
  try { saved = localStorage.getItem("${STORAGE_KEY}"); } catch (e) {}
  var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})();`;

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the theme still changes, it just isn't remembered.
  }
}

/** Calls `onChange` whenever data-theme changes. Returns a function that stops it. */
export function watchTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
