import { config } from "../config";
import { useT } from "../i18n";
import { linkTo } from "../router";
import { Icon } from "./Icon";
import { LangSwitch } from "./LangSwitch";

type Props = { path: string; onProno: () => void };

/**
 * Navigation du site public.
 * Ordinateur : barre en haut (logo, liens, FR/PT).
 * Téléphone : barre en haut (logo, FR/PT) + onglets en bas, à portée de pouce.
 */
export function SiteNav({ path, onProno }: Props) {
  const t = useT();
  const items = [
    { to: "/", key: "", label: t.navHome, icon: "home" },
    { to: "/liste", key: "/liste", label: t.navList, icon: "gift" },
  ];
  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-gold/30 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <a href="/" onClick={linkTo("/")} className="flex items-center gap-2">
            <img src="/logo-dore.svg" alt="" className="h-8 w-8" />
            <span className="font-script text-2xl leading-none text-gold-dark">{config.parents}</span>
          </a>
          <div className="hidden items-center gap-1 sm:flex">
            {items.map((it) => (
              <a
                key={it.key}
                href={it.to}
                onClick={linkTo(it.to)}
                aria-current={path === it.key ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm uppercase tracking-[0.2em] transition ${path === it.key ? "bg-gold text-white" : "text-ink/80 hover:bg-sand"}`}
              >
                {it.label}
              </a>
            ))}
            <button onClick={onProno} className="rounded-full px-4 py-2 text-sm uppercase tracking-[0.2em] text-ink/80 transition hover:bg-sand">
              {t.navProno}
            </button>
          </div>
          <LangSwitch inline />
        </div>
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
