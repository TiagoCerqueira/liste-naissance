import type { Gift } from "../../gifts";
import type { Offrande, Prono, SiteSettings } from "../../store";
import { config } from "../../config";
import { Icon } from "../Icon";
import { sexeSplit } from "./Pronostics";
import { AdminLink } from "./ui";

type Props = { rows: Offrande[]; gifts: Gift[]; pronos: Prono[]; settings: SiteSettings | null };

const tile = "flex flex-col rounded-2xl border border-gold/40 bg-white/70 p-4 transition hover:border-gold hover:bg-white sm:p-5";

/** /la-famille : vue d'ensemble, en un coup d'œil, avec des raccourcis vers chaque page. */
export function Accueil({ rows, gifts, pronos, settings }: Props) {
  const split = sexeSplit(pronos);
  const sansPt = gifts.filter((g) => !g.pt?.title).length;
  const taken = new Set(rows.map((o) => o.giftId));
  const libres = gifts.filter((g) => !taken.has(g.id)).length;
  const news = [
    ...rows.map((o) => ({
      at: o.createdAt ?? "",
      to: "/reservations",
      icon: "gift",
      text: (
        <>
          <span className="font-medium">{o.name}</span> a réservé{" "}
          <span className="text-gold-dark">{gifts.find((g) => g.id === o.giftId)?.title ?? "un cadeau"}</span>
        </>
      ),
    })),
    ...pronos.map((p) => ({
      at: p.createdAt,
      to: "/pronostics/reponses",
      icon: "star",
      text: (
        <>
          <span className="font-medium">{p.firstName} {p.lastName}</span> a fait un pronostic
        </>
      ),
    })),
  ]
    .filter((n) => n.at)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return (
    <>
      <h1 className="font-script text-4xl leading-tight text-gold-dark sm:text-6xl">Bonjour {config.parents}</h1>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <AdminLink to="/reservations" className={tile}>
          <span className="text-xs uppercase tracking-[0.15em] text-taupe">Réservations</span>
          <span className="mt-1 text-3xl font-medium text-gold-dark">{rows.length}</span>
          <span className="mt-auto pt-1 text-xs text-taupe">sur {gifts.length} cadeaux</span>
        </AdminLink>
        <AdminLink to="/cadeaux" className={tile}>
          <span className="text-xs uppercase tracking-[0.15em] text-taupe">Cadeaux</span>
          <span className="mt-1 text-3xl font-medium text-gold-dark">{gifts.length}</span>
          <span className="mt-auto pt-1 text-xs text-taupe">
            {libres} encore libre{libres > 1 ? "s" : ""}
            {sansPt > 0 && ` · ${sansPt} sans PT`}
          </span>
        </AdminLink>
        <AdminLink to="/pronostics" className={tile}>
          <span className="text-xs uppercase tracking-[0.15em] text-taupe">Pronostics</span>
          <span className="mt-1 text-3xl font-medium text-gold-dark">{pronos.length}</span>
          <span className="mt-auto pt-1 text-xs text-taupe">
            {pronos.length ? split.map((s) => `${s.emoji} ${s.pct} %`).join(" · ") : "aucun pour l'instant"}
          </span>
        </AdminLink>
        <AdminLink to="/reglages" className={tile}>
          <span className="text-xs uppercase tracking-[0.15em] text-taupe">La liste</span>
          <span className="mt-2 text-lg font-medium text-gold-dark">
            {settings ? (settings.enConstruction ? "En construction" : "Visible") : "…"}
          </span>
          <span className="mt-auto pt-1 text-xs text-taupe">{settings?.enConstruction ? "cachée aux visiteurs" : "ouverte à tous"}</span>
        </AdminLink>
      </div>

      <h2 className="mt-10 text-xs uppercase tracking-[0.2em] text-taupe">Dernières nouvelles</h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-gold/40 bg-white/70">
        {news.map((n, i) => (
          <AdminLink key={i} to={n.to} className="flex items-center gap-3 border-t border-gold/20 p-4 text-sm first:border-t-0 hover:bg-white">
            <Icon name={n.icon} className="h-5 w-5 shrink-0 text-gold" />
            <span className="min-w-0 flex-1">{n.text}</span>
            <span className="shrink-0 text-right text-xs text-taupe">{quand(n.at)}</span>
          </AdminLink>
        ))}
        {!news.length && <p className="p-6 text-center text-sm text-taupe">Rien de nouveau pour l'instant.</p>}
      </div>
    </>
  );
}

/** « 14 déc. · 21:07 », à l'heure de Paris quel que soit l'appareil. */
function quand(at: string) {
  if (!at) return "";
  const d = new Date(at);
  const tz = "Europe/Paris";
  const jour = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: tz });
  const heure = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: tz });
  return `${jour} · ${heure}`;
}
