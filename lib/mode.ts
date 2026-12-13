/** Which face of the site to show at /. Remembered in a cookie so the server renders the right one. */
export type Mode = "terminal" | "simple";

export const MODE_COOKIE = "mode";
export const MODE_EVENT = "site-mode";

/** Client only: remember the mode and tell the home page to swap. */
export function setMode(mode: Mode) {
  document.cookie = `${MODE_COOKIE}=${mode}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new CustomEvent<Mode>(MODE_EVENT, { detail: mode }));
}
