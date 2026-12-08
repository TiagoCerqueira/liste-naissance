import { useEffect } from "react";
import { config } from "../config";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";
import { useT } from "../i18n";

/** Affichée à la place du site public quand config.enConstruction est activé. */
export function EnConstruction() {
  const t = useT();
  useEffect(() => {
    document.title = t.pageTitle;
  }, [t]);
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden supports-[height:100dvh]:min-h-[100dvh]">
      <LangSwitch />
      <main className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-12 text-center sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_65%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-24 left-[8%] hidden h-14 w-14 sm:block animate-float text-gold/40 [animation-delay:3s]" />
        <Icon name="heart" className="absolute bottom-32 right-[10%] hidden h-6 w-6 sm:block animate-float text-gold/50 [animation-delay:.8s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="h-20 w-20 animate-fade-up sm:h-28 sm:w-28" />
        <p className="mt-6 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-1 animate-fade-up font-script text-6xl leading-tight text-gold sm:text-8xl [animation-delay:300ms]">
          {t.buildingTitle}
        </h1>
        <div className="mx-auto mt-6 w-[60%] max-w-sm animate-fade-up border-b-4 border-gold [animation-delay:400ms]" />
        <p className="mx-auto mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-ink sm:text-xl [animation-delay:450ms]">
          {t.building}
        </p>
        <p className="mx-auto mt-3 max-w-md animate-fade-up text-sm text-ink/70 sm:text-base [animation-delay:550ms]">
          {t.buildingSoon}
        </p>
      </main>
    </div>
  );
}
