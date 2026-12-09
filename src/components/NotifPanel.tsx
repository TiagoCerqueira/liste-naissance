import { useState } from "react";
import { adminSettings, type SiteSettings } from "../store";

const IOS = "https://apps.apple.com/app/id1625396347";
const ANDROID = "https://play.google.com/store/apps/details?id=io.heckel.ntfy";

/**
 * Espace parents : notifications sur le téléphone (appli gratuite ntfy) à chaque réservation
 * ou pronostic. Le nom du sujet sert de mot de passe : il n'est affiché qu'ici.
 */
export function NotifPanel({ code, settings, onChange }: { code: string; settings: SiteSettings; onChange: (s: SiteSettings) => void }) {
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");
  const [copied, setCopied] = useState(false);
  const notif = settings.notif;
  if (!notif) return null;

  const run = async (patch: Parameters<typeof adminSettings>[1], done?: string) => {
    setBusy(true);
    setInfo("");
    try {
      onChange(await adminSettings(code, patch));
      if (done) setInfo(done);
    } catch (e) {
      setInfo(e instanceof Error ? `Échec : ${e.message}` : "Échec");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(notif.topic);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* le nom reste sélectionnable à la main */
    }
  };

  return (
    <details className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
        <span>
          <span className="font-medium text-ink">Notifications sur le téléphone</span>
          <span className="ml-2 text-sm text-taupe">{notif.enabled ? "activées" : "coupées"} · toucher pour régler</span>
        </span>
        <button
          role="switch"
          aria-checked={notif.enabled}
          disabled={busy}
          onClick={(e) => {
            e.preventDefault();
            run({ notif: { enabled: !notif.enabled } });
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-50 ${notif.enabled ? "bg-gold" : "bg-taupe/40"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${notif.enabled ? "left-7" : "left-1"}`} />
          <span className="sr-only">Notifications</span>
        </button>
      </summary>

      <div className="mt-4 space-y-3 text-sm text-taupe">
        <p>
          Une petite notification arrive à chaque cadeau réservé ou pronostic envoyé (prénom de l'invité et nom du
          cadeau seulement). À faire une fois sur chaque téléphone (Sophie et Tiago) :
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Installer l'appli gratuite <strong className="text-ink">ntfy</strong> :{" "}
            <a href={IOS} className="text-gold-dark underline underline-offset-2">iPhone</a> ou{" "}
            <a href={ANDROID} className="text-gold-dark underline underline-offset-2">Android</a> (aucun compte à créer).
          </li>
          <li>
            Dans l'appli, toucher <strong className="text-ink">+</strong> et coller ce nom de sujet (laisser le serveur
            par défaut ntfy.sh), puis accepter les notifications :
            <span className="mt-2 flex flex-wrap items-center gap-2">
              <code className="select-all break-all rounded-lg bg-sand px-3 py-1.5 text-ink">{notif.topic}</code>
              <button onClick={copy} className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand">
                {copied ? "Copié ✓" : "Copier"}
              </button>
            </span>
          </li>
          <li>
            <button
              disabled={busy}
              onClick={() => run({ notif: { test: true } }, "Test envoyé : il doit arriver sur les téléphones abonnés.")}
              className="rounded-full bg-gold px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-white hover:bg-gold-dark disabled:opacity-60"
            >
              Envoyer un test
            </button>
          </li>
        </ol>
        {info && <p className="text-ink">{info}</p>}
        <p className="text-xs">
          Ce nom fait office de mot de passe : ne le partagez qu'entre vous deux. S'il a circulé,{" "}
          <button
            disabled={busy}
            onClick={() => {
              if (confirm("Changer le nom du sujet ? Il faudra se réabonner dans l'appli sur chaque téléphone.")) {
                run({ notif: { newTopic: true } }, "Nouveau nom créé : réabonnez-vous avec celui-ci.");
              }
            }}
            className="underline underline-offset-2"
          >
            en créer un nouveau
          </button>
          .
        </p>
      </div>
    </details>
  );
}
