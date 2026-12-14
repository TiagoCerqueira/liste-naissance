import { config } from "../../config";
import type { SiteSettings } from "../../store";
import { PageTitle } from "./ui";

/** /la-famille/reglages : « en construction », aperçu, sauvegarde, déconnexion. */
export function Reglages({
  settings,
  saving,
  onToggle,
  onLogout,
}: {
  settings: SiteSettings | null;
  saving: boolean;
  onToggle: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <PageTitle title="Réglages" />

      {settings && (
        <div className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
          <div className="max-w-xl">
            <p className="font-medium text-ink">Liste « en construction »</p>
            <p className="mt-1 text-sm text-taupe">
              {settings.enConstruction
                ? "Activé : les visiteurs de la liste voient seulement « La liste de naissance est en cours de construction ». "
                : "Désactivé : la liste est visible par tout le monde. "}
              /pronostics reste toujours ouvert.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={settings.enConstruction}
            disabled={saving}
            onClick={onToggle}
            className={`relative mt-1 h-8 w-14 shrink-0 rounded-full transition disabled:opacity-50 ${settings.enConstruction ? "bg-gold" : "bg-taupe/40"}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${settings.enConstruction ? "left-7" : "left-1"}`} />
            <span className="sr-only">Liste en construction</span>
          </button>
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
        <p className="font-medium text-ink">Voir la vraie liste</p>
        <p className="mt-1 text-sm text-taupe">
          Ce lien vous montre la liste même pendant la construction (cet appareil s'en souvient).
        </p>
        <a
          href={`/liste?apercu=${config.motApercu}`}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium uppercase tracking-[0.15em] text-white shadow shadow-gold/30 transition hover:bg-gold-dark"
        >
          Voir la liste →
        </a>
      </div>

      <div className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
        <p className="font-medium text-ink">Sauvegarde</p>
        <p className="mt-1 text-sm text-taupe">
          Chaque matin, s'il y a du nouveau (et au moins une fois par semaine), toutes les données (cadeaux,
          réservations, pronostics) partent par e-mail à l'adresse de sauvegarde réglée dans Amplify.
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
        <p className="font-medium text-ink">Cet appareil</p>
        <p className="mt-1 text-sm text-taupe">Le code est retenu jusqu'à la fermeture de l'onglet.</p>
        <button onClick={onLogout} className="mt-3 rounded-full border border-gold/60 px-5 py-2 text-sm text-gold-dark hover:bg-sand">
          Se déconnecter
        </button>
      </div>
    </>
  );
}
