import { useCallback, useEffect, useState, type FormEvent } from "react";
import { gifts as initialGifts, type Gift } from "../gifts";
import { adminCancel, adminGifts, adminList, adminPronos, adminSettings, type Offrande, type Prono, type SiteSettings } from "../store";
import { usePath } from "../router";
import { GiftsManager } from "./GiftsManager";
import { Icon } from "./Icon";
import { Accueil } from "./admin/Accueil";
import { PRONO_TABS, Pronostics } from "./admin/Pronostics";
import { Reglages } from "./admin/Reglages";
import { Reservations } from "./admin/Reservations";
import { AdminLink, BASE } from "./admin/ui";

const SESSION_KEY = "liste-naissance-admin";

/** Pages de l'espace parents, chacune à sa propre adresse (/la-famille/cadeaux…). */
const PAGES = [
  { key: "", label: "Accueil", icon: "home" },
  { key: "/reservations", label: "Réservations", icon: "check" },
  { key: "/cadeaux", label: "Cadeaux", icon: "gift" },
  { key: "/pronostics", label: "Pronostics", icon: "star" },
  { key: "/reglages", label: "Réglages", icon: "settings" },
] as const;
const VALID = new Set<string>([
  ...PAGES.map((p) => p.key),
  ...PRONO_TABS.map((t) => `/pronostics${t.key}`),
]);

function CodeGate({ onSubmit, error, busy }: { onSubmit: (code: string) => void; error: string; busy: boolean }) {
  const [code, setCode] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(code.trim());
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border-4 border-gold/60 bg-white/70 p-8 text-center">
        <img src="/logo-dore.svg" alt="" className="mx-auto h-16 w-16" />
        <h1 className="mt-3 font-script text-4xl text-gold-dark">Espace parents</h1>
        <input
          autoFocus
          type="password"
          inputMode="numeric"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code"
          className="mt-6 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 text-center tracking-[0.4em] outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <button
          disabled={busy}
          className="mt-4 w-full rounded-full bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark disabled:opacity-60"
        >
          {busy ? "Vérification…" : "Entrer"}
        </button>
        <a href="/" className="mt-4 block text-sm text-taupe underline underline-offset-4">Retour au site</a>
      </form>
    </div>
  );
}

/** Vue pour Sophie & Tiago : sophie-tiago.fr/la-famille. Le code est vérifié par le serveur. */
export function Admin() {
  const path = usePath();
  const rel = path.startsWith(BASE) ? path.slice(BASE.length) : "";
  const sub = VALID.has(rel) ? rel : "";
  const page = sub.startsWith("/pronostics") ? "/pronostics" : sub;

  const [code, setCode] = useState(() => sessionStorage.getItem(SESSION_KEY) ?? "");
  const [rows, setRows] = useState<Offrande[] | null>(null);
  const [pronos, setPronos] = useState<Prono[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Adresse inconnue sous /la-famille/… : retour à l'accueil de l'espace parents.
  useEffect(() => {
    if (rel !== sub) window.history.replaceState(null, "", BASE + sub + window.location.search);
  }, [rel, sub]);

  useEffect(() => {
    const label = PAGES.find((p) => p.key === page)?.label;
    document.title = `${label && page ? `${label} · ` : ""}Espace parents`;
  }, [page]);

  const deleteProno = async (id: string) => {
    try {
      setPronos(await adminPronos(code, id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    }
  };

  const cancel = async (giftId: string) => {
    try {
      await adminCancel(code, giftId);
      setRows((r) => (r ?? []).filter((o) => o.giftId !== giftId));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    }
  };

  const toggleConstruction = async () => {
    if (!settings) return;
    setSavingSettings(true);
    try {
      setSettings(await adminSettings(code, { enConstruction: !settings.enConstruction }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSavingSettings(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setCode("");
    setRows(null);
  };

  const load = useCallback(async (c: string) => {
    setBusy(true);
    setError("");
    try {
      const [list, pr, st] = await Promise.all([adminList(c), adminPronos(c), adminSettings(c)]);
      setSettings(st);
      let g = await adminGifts(c, "list");
      // Premier passage : on importe la liste d'origine (mêmes identifiants, les réservations restent liées).
      if (!g.length) g = await adminGifts(c, "seed", initialGifts);
      setGifts(g);
      // Cadeaux sans version portugaise : traduits automatiquement en arrière-plan.
      if (g.some((x) => !x.pt?.title)) adminGifts(c, "translate-missing").then(setGifts).catch(() => {});
      sessionStorage.setItem(SESSION_KEY, c);
      setCode(c);
      setRows(list);
      setPronos(pr);
    } catch (e) {
      sessionStorage.removeItem(SESSION_KEY);
      setRows(null);
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (code) load(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!rows) return <CodeGate onSubmit={load} error={error} busy={busy} />;

  const badge: Record<string, number> = { "/reservations": rows.length, "/pronostics": pronos.length };

  return (
    <div className="min-h-screen pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-12">
      {/* Barre du haut : logo, pages (ordinateur), actualiser */}
      <nav className="sticky top-0 z-40 border-b border-gold/30 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <AdminLink to="" className="flex shrink-0 items-center gap-2">
            <img src="/logo-dore.svg" alt="" className="h-8 w-8" />
            <span className="font-script text-2xl leading-none text-gold-dark">Espace parents</span>
          </AdminLink>
          <div className="hidden items-center gap-1 md:flex">
            {PAGES.map((p) => (
              <AdminLink
                key={p.key}
                to={p.key}
                aria-current={page === p.key ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-sm transition ${page === p.key ? "bg-gold text-white" : "text-ink/80 hover:bg-sand"}`}
              >
                {p.label}
                {badge[p.key] !== undefined && (
                  <span className={`ml-1.5 text-xs ${page === p.key ? "text-white/80" : "text-taupe"}`}>{badge[p.key]}</span>
                )}
              </AdminLink>
            ))}
          </div>
          <button
            onClick={() => load(code)}
            disabled={busy}
            title="Actualiser"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-taupe hover:bg-sand disabled:opacity-50"
          >
            <Icon name="refresh" className={`h-5 w-5 ${busy ? "animate-spin" : ""}`} />
            <span className="sr-only">Actualiser</span>
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-5 py-8">
        {page === "" && <Accueil rows={rows} gifts={gifts} pronos={pronos} settings={settings} />}
        {page === "/reservations" && <Reservations rows={rows} gifts={gifts} onCancel={cancel} />}
        {page === "/cadeaux" && (
          <GiftsManager code={code} gifts={gifts} reservedIds={new Set(rows.map((r) => r.giftId))} onChange={setGifts} />
        )}
        {page === "/pronostics" && <Pronostics sub={sub.slice("/pronostics".length)} pronos={pronos} onDelete={deleteProno} />}
        {page === "/reglages" && <Reglages settings={settings} saving={savingSettings} onToggle={toggleConstruction} onLogout={logout} />}
      </main>

      {/* Onglets du bas, téléphone et tablette */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {PAGES.map((p) => (
            <AdminLink
              key={p.key}
              to={p.key}
              aria-current={page === p.key ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] ${page === p.key ? "font-medium text-gold-dark" : "text-taupe"}`}
            >
              <Icon name={p.icon} className={`h-6 w-6 ${page === p.key ? "stroke-[1.8]" : ""}`} />
              {p.label}
              {!!badge[p.key] && (
                <span className="absolute left-1/2 top-1 ml-2 min-w-4 rounded-full bg-gold px-1 text-center text-[10px] leading-4 text-white">
                  {badge[p.key]}
                </span>
              )}
            </AdminLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
