import { setLang, useLang, type Lang } from "../i18n";

/** Bouton FR / PT : en haut à droite (fixe), ou dans la barre de navigation (inline). */
export function LangSwitch({ inline = false }: { inline?: boolean }) {
  const lang = useLang();
  return (
    <div className={`${inline ? "" : "fixed right-3 top-3 z-40"} flex overflow-hidden rounded-full border border-gold/60 bg-cream/90 text-xs font-medium tracking-[0.15em] shadow-sm backdrop-blur`}>
      {(["fr", "pt"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`px-3 py-1.5 uppercase transition ${lang === l ? "bg-gold text-white" : "text-gold-dark hover:bg-sand"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
