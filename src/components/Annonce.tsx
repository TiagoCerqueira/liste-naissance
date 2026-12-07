import { useEffect, useState } from "react";
import { config } from "../config";
import { Icon } from "./Icon";
import { PronoModal } from "./PronoModal";
import { LangSwitch } from "./LangSwitch";
import { useT } from "../i18n";

/** Page d'annonce sans la liste : sophie-tiago.fr/pronostics */
export function Annonce() {
  const t = useT();
  const [prono, setProno] = useState(false);
  useEffect(() => {
    document.title = t.pageTitle;
  }, [t]);
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden supports-[height:100dvh]:min-h-[100dvh]">
      <LangSwitch />
      <header className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-12 text-center sm:py-16 [@media(max-height:700px)]:pt-8">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_65%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-24 left-[8%] hidden h-14 w-14 sm:block animate-float text-gold/40 [animation-delay:3s]" />
        <Icon name="heart" className="absolute bottom-32 right-[10%] hidden h-6 w-6 sm:block animate-float text-gold/50 [animation-delay:.8s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="h-16 w-16 animate-fade-up sm:h-28 sm:w-28 [@media(max-height:700px)]:h-12 [@media(max-height:700px)]:w-12" />
        <p className="mt-4 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe sm:mt-6 [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-1 animate-fade-up whitespace-nowrap font-script text-[clamp(2.5rem,12.5vw,3.75rem)] leading-tight text-gold sm:text-8xl [animation-delay:300ms]">
          {t.title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl animate-fade-up text-base leading-relaxed text-ink/80 sm:mt-5 sm:text-lg [@media(max-height:700px)]:mt-2 [@media(max-height:700px)]:text-[15px] [@media(max-height:700px)]:leading-snug [animation-delay:450ms]">
          {t.announce}
        </p>

        <div className="mx-auto mt-6 w-[80%] max-w-md animate-fade-up border-b-4 border-gold sm:mt-10 [@media(max-height:700px)]:mt-4 [animation-delay:550ms]" />

        <h2 className="mt-6 animate-fade-up font-script text-4xl text-gold-dark sm:mt-10 sm:text-5xl [@media(max-height:700px)]:mt-4 [@media(max-height:700px)]:text-3xl [animation-delay:600ms]">{t.pronoGame}</h2>
        <p className="mx-auto mt-2 max-w-md animate-fade-up text-sm text-ink/75 sm:mt-3 sm:text-base [@media(max-height:700px)]:leading-snug [animation-delay:650ms]">
          {t.pronoGameText}
        </p>
        <button
          onClick={() => setProno(true)}
          className="mt-6 inline-flex animate-fade-up sm:mt-8 [@media(max-height:700px)]:mt-4 items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-white sm:px-8 sm:tracking-[0.25em] shadow-lg shadow-gold/30 transition hover:bg-gold-dark [animation-delay:700ms]"
        >
          <Icon name="star" className="h-5 w-5" /> {t.doProno}
        </button>
      </header>

      {prono && <PronoModal onClose={() => setProno(false)} />}
    </div>
  );
}
