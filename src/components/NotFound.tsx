import { useEffect } from "react";
import { config } from "../config";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";
import { useT } from "../i18n";

/** Page 404 : adresse inconnue. */
export function NotFound() {
  const t = useT();
  useEffect(() => {
    document.title = `${t.notFoundTitle} · ${config.parents}`;
  }, [t]);
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden supports-[height:100dvh]:min-h-[100dvh]">
      <LangSwitch />
      <main className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-12 text-center sm:py-16">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_65%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-24 left-[8%] hidden h-14 w-14 sm:block animate-float text-gold/40 [animation-delay:3s]" />

        <p className="animate-fade-up font-script text-[7rem] leading-none text-gold/80 sm:text-[10rem]">404</p>
        <h1 className="mt-2 animate-fade-up font-script text-5xl leading-tight text-gold-dark sm:text-6xl [animation-delay:150ms]">
          {t.notFoundTitle}
        </h1>
        <div className="mx-auto mt-6 w-[60%] max-w-sm animate-fade-up border-b-4 border-gold [animation-delay:250ms]" />
        <p className="mx-auto mt-6 max-w-md animate-fade-up text-base leading-relaxed text-ink/80 sm:text-lg [animation-delay:350ms]">
          {t.notFoundText}
        </p>
        <a
          href="/"
          className="mt-8 inline-flex animate-fade-up items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark sm:tracking-[0.25em] [animation-delay:450ms]"
        >
          <Icon name="heart" className="h-5 w-5" /> {t.notFoundBack}
        </a>
      </main>
    </div>
  );
}
