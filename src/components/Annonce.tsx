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
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <LangSwitch />
      <header className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_65%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-24 left-[8%] h-14 w-14 animate-float text-gold/40 [animation-delay:3s]" />
        <Icon name="heart" className="absolute bottom-32 right-[10%] h-6 w-6 animate-float text-gold/50 [animation-delay:.8s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="h-24 w-24 animate-fade-up sm:h-28 sm:w-28" />
        <p className="mt-6 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-2 animate-fade-up whitespace-nowrap font-script text-[clamp(2.5rem,12.5vw,3.75rem)] leading-tight text-gold sm:text-8xl [animation-delay:300ms]">
          {t.title}
        </h1>
        <p className="mx-auto mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-ink/80 [animation-delay:450ms]">
          {t.announce}
        </p>

        <div className="mx-auto mt-10 w-[80%] max-w-md animate-fade-up border-b-4 border-gold [animation-delay:550ms]" />

        <h2 className="mt-10 animate-fade-up font-script text-4xl text-gold-dark sm:text-5xl [animation-delay:600ms]">{t.pronoGame}</h2>
        <p className="mx-auto mt-3 max-w-md animate-fade-up text-ink/75 [animation-delay:650ms]">
          {t.pronoGameText}
        </p>
        <button
          onClick={() => setProno(true)}
          className="mt-8 inline-flex animate-fade-up items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-medium uppercase tracking-[0.25em] text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark [animation-delay:700ms]"
        >
          <Icon name="star" className="h-5 w-5" /> {t.doProno}
        </button>
      </header>

      <footer className="px-6 pb-10 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-taupe">{config.parents}</p>
      </footer>

      {prono && <PronoModal onClose={() => setProno(false)} />}
    </div>
  );
}
