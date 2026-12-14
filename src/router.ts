import { useSyncExternalStore, type MouseEvent } from "react";

/** Mini-routeur : change de page sans recharger (pushState), et suit les boutons précédent/suivant. */
const clean = (p: string) => p.replace(/\/+$/, "").replace(/\/index\.html$/, "");

const listeners = new Set<() => void>();
window.addEventListener("popstate", () => listeners.forEach((f) => f()));

export function currentPath() {
  return clean(window.location.pathname);
}

export function usePath(): string {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    currentPath,
  );
}

export function navigate(to: string) {
  if (clean(to) === currentPath()) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  // On garde ?lang= pour que la langue choisie suive.
  const url = new URL(to, window.location.origin);
  const lang = new URLSearchParams(window.location.search).get("lang");
  if (lang) url.searchParams.set("lang", lang);
  window.history.pushState(null, "", url.pathname + url.search + url.hash);
  window.scrollTo(0, 0);
  listeners.forEach((f) => f());
}

/** onClick pour un <a href> interne : navigation sans rechargement (Ctrl/Cmd-clic garde l'onglet). */
export function linkTo(to: string) {
  return (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
}
