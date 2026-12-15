import { useT } from "../i18n";
import { linkTo } from "../router";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";

type Props = { path: string; onProno: () => void };

/**
 * Navigation du site public.
 * Pas de barre d'en-tête : FR/PT flottant en haut à droite, comme à l'origine.
 * Ordinateur : liens en haut à gauche. Téléphone : onglets en bas, à portée de pouce.
 */
export function SiteNav({ path, onProno }: Props) {
  const t = useT();
  const items = [
    { to: "/", key: "", label: t.navHome, icon: "home" },
    { to: "/liste", key: "/liste", label: t.navList, icon: "gift" },
  ];
  return (
    <>
      {/* Comme avant : FR/PT en haut à droite, pas de barre d'en-tête.
          Il défile avec la page pour ne pas cacher la recherche collée en haut de la liste. */}
      <div className="absolute right-3 top-3 z-40">
        <LangSwitch inline />
      </div>

      {/* Ordinateur : liens discrets en haut à gauche (défilent avec la page) */}
      <nav className="absolute left-3 top-3 z-40 hidden overflow-hidden rounded-full border border-gold/60 bg-cream/90 text-xs font-medium tracking-[0.15em] shadow-sm backdrop-blur sm:flex">
        {items.map((it) => (
          <a
            key={it.key}
            href={it.to}
            onClick={linkTo(it.to)}
            aria-current={path === it.key ? "page" : undefined}
            className={`px-4 py-1.5 uppercase transition ${path === it.key ? "bg-gold text-white" : "text-gold-dark hover:bg-sand"}`}
          >
            {it.label}
          </a>
        ))}
        <button onClick={onProno} className="px-4 py-1.5 uppercase text-gold-dark transition hover:bg-sand">
          {t.navProno}
        </button>
      </nav>

      {/* Onglets du bas, téléphone uniquement */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="grid grid-cols-3">
          {items.map((it) => (
            <a
              key={it.key}
              href={it.to}
              onClick={linkTo(it.to)}
              aria-current={path === it.key ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] uppercase tracking-[0.15em] ${path === it.key ? "text-gold-dark" : "text-taupe"}`}
            >
              <Icon name={it.icon} className={`h-6 w-6 ${path === it.key ? "stroke-[1.8]" : ""}`} />
              {it.label}
            </a>
          ))}
          <button onClick={onProno} className="flex flex-col items-center gap-0.5 py-2 text-[11px] uppercase tracking-[0.15em] text-taupe">
            <Icon name="star" className="h-6 w-6" />
            {t.navProno}
          </button>
        </div>
      </nav>
    </>
  );
}
