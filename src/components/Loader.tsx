import { useT } from "../i18n";

/** Trois points dorés qui respirent (chargement d'une partie de page). */
export function Dots({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-2.5 w-2.5 animate-breathe rounded-full bg-gold" style={{ animationDelay: `${i * 180}ms` }} />
      ))}
    </span>
  );
}

/** Écran de chargement plein écran, à la charte du site. */
export function Loader() {
  const t = useT();
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_65%)] supports-[height:100dvh]:min-h-[100dvh]">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-gold/15 border-t-gold [animation-duration:1.4s]" />
        <img src="/logo-dore.svg" alt="" className="h-20 w-20 animate-breathe" />
      </div>
      <Dots className="mt-8" />
      <span className="sr-only">{t.loading}</span>
    </div>
  );
}
