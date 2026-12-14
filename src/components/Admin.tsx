import { useCallback, useEffect, useState, type FormEvent } from "react";
import { gifts as initialGifts, type Gift } from "../gifts";
import { adminCancel, adminGifts, adminList, adminPronos, adminSettings, type Offrande, type Prono, type SiteSettings } from "../store";
import { config } from "../config";
import { GiftsManager } from "./GiftsManager";
import { formatAnswer, pronoQuestions } from "../../amplify/functions/shared/pronos-questions";

const tableQuestions = pronoQuestions.filter((q) => !(q.kind === "text" && q.multiline));
const SESSION_KEY = "liste-naissance-admin";

/** Pourcentages entiers qui totalisent exactement 100 (méthode du plus fort reste). */
function roundTo100(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return counts.map(() => 0);
  const raw = counts.map((n) => (n / total) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => ({ i, rest: r - Math.floor(r) }))
    .sort((a, b) => b.rest - a.rest)
    .forEach(({ i }) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

/** « 4 réponses sur 6 pronostics » : base de calcul visible sous chaque question. */
function answeredLabel(answered: number, all: number): string {
  const r = `${answered} ${answered > 1 ? "réponses" : "réponse"}`;
  return answered === all ? r : `${r} sur ${all} ${all > 1 ? "pronostics" : "pronostic"}`;
}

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

const TAB_KEY = "liste-naissance-admin-tab";

/** Vue pour Sophie & Tiago : sophie-tiago.fr/la-famille. Le code est vérifié par le serveur. */
export function Admin() {
  const [code, setCode] = useState(() => sessionStorage.getItem(SESSION_KEY) ?? "");
  const [rows, setRows] = useState<Offrande[] | null>(null);
  const [pronos, setPronos] = useState<Prono[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [confirmProno, setConfirmProno] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [tab, setTab] = useState<"cadeaux" | "pronostics">(() =>
    sessionStorage.getItem(TAB_KEY) === "pronostics" ? "pronostics" : "cadeaux",
  );
  const showTab = (t: "cadeaux" | "pronostics") => {
    setTab(t);
    sessionStorage.setItem(TAB_KEY, t);
  };

  const deleteProno = async (id: string) => {
    try {
      setPronos(await adminPronos(code, id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setConfirmProno(null);
    }
  };

  const cancel = async (giftId: string) => {
    setCancelling(giftId);
    try {
      await adminCancel(code, giftId);
      setRows((r) => (r ?? []).filter((o) => o.giftId !== giftId));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setCancelling(null);
      setConfirm(null);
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

  const sorted = [...rows].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const sortedPronos = [...pronos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pronoDelete = (id: string) =>
    confirmProno === id ? (
      <span className="inline-flex gap-2">
        <button onClick={() => deleteProno(id)} className="rounded-full bg-red-500/90 px-3 py-1 text-xs text-white hover:bg-red-600">Oui, supprimer</button>
        <button onClick={() => setConfirmProno(null)} className="rounded-full border border-taupe/40 px-3 py-1 text-xs text-taupe">Non</button>
      </span>
    ) : (
      <button onClick={() => setConfirmProno(id)} className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand">Supprimer</button>
    );
  const title = (id: string) => gifts.find((g) => g.id === id)?.title ?? id;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={`/liste?apercu=${config.motApercu}`}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium uppercase tracking-[0.15em] text-white shadow shadow-gold/30 transition hover:bg-gold-dark"
        >
          ← Voir la liste
        </a>
        <button onClick={() => load(code)} className="text-sm text-taupe underline underline-offset-4">{busy ? "…" : "Actualiser"}</button>
      </div>

      {settings && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
          <div className="max-w-xl">
            <p className="font-medium text-ink">Liste « en construction »</p>
            <p className="mt-1 text-sm text-taupe">
              {settings.enConstruction
                ? "Activé : les visiteurs de la liste voient seulement « La liste de naissance est en cours de construction ». "
                : "Désactivé : la liste est visible par tout le monde. "}
              /pronostics reste toujours ouvert. Le bouton « Voir la liste » ci-dessus vous montre la vraie liste
              même pendant la construction (cet appareil s'en souvient).
            </p>
          </div>
          <button
            role="switch"
            aria-checked={settings.enConstruction}
            disabled={savingSettings}
            onClick={toggleConstruction}
            className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-50 ${settings.enConstruction ? "bg-gold" : "bg-taupe/40"}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${settings.enConstruction ? "left-7" : "left-1"}`} />
            <span className="sr-only">Liste en construction</span>
          </button>
        </div>
      )}

      <div role="tablist" className="mt-6 flex gap-2 border-b-2 border-gold/30">
        {([
          ["cadeaux", "Cadeaux", rows.length],
          ["pronostics", "Pronostics", pronos.length],
        ] as const).map(([id, label, n]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => showTab(id)}
            className={`-mb-0.5 rounded-t-2xl border-2 border-b-0 px-5 py-2.5 text-sm font-medium uppercase tracking-[0.15em] transition ${
              tab === id ? "border-gold/60 bg-white text-gold-dark" : "border-transparent text-taupe hover:text-gold-dark"
            }`}
          >
            {label} <span className="ml-1 rounded-full bg-sand px-2 py-0.5 text-xs normal-case tracking-normal">{n}</span>
          </button>
        ))}
      </div>

      {tab === "cadeaux" && (
      <>
      <h1 className="mt-8 font-script text-6xl text-gold-dark">Qui offre quoi</h1>
      <p className="mt-2 text-sm text-taupe">
        {rows.length} réservation{rows.length > 1 ? "s" : ""} sur {gifts.length} cadeaux
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-gold/40 bg-white/70">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand text-xs uppercase tracking-[0.15em] text-taupe">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Qui</th>
              <th className="p-3">Cadeau</th>
              <th className="p-3">Petit mot</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((o) => (
              <tr key={o.giftId} className="border-t border-gold/20 align-top">
                <td className="whitespace-nowrap p-3 text-taupe">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("fr-FR") : ""}</td>
                <td className="p-3 font-medium">{o.name}</td>
                <td className="p-3">{title(o.giftId)}</td>
                <td className="p-3 italic text-ink/75">{o.message}</td>
                <td className="whitespace-nowrap p-3 text-right">
                  {confirm === o.giftId ? (
                    <span className="inline-flex gap-2">
                      <button
                        onClick={() => cancel(o.giftId)}
                        disabled={cancelling === o.giftId}
                        className="rounded-full bg-red-500/90 px-3 py-1 text-xs text-white hover:bg-red-600 disabled:opacity-60"
                      >
                        {cancelling === o.giftId ? "…" : "Oui, annuler"}
                      </button>
                      <button onClick={() => setConfirm(null)} className="rounded-full border border-taupe/40 px-3 py-1 text-xs text-taupe">
                        Non
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirm(o.giftId)}
                      className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand"
                      title="Le cadeau redevient disponible sur le site"
                    >
                      Annuler
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!sorted.length && (
              <tr><td colSpan={5} className="p-6 text-center text-taupe">Aucune réservation pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <GiftsManager code={code} gifts={gifts} reservedIds={new Set(rows.map((r) => r.giftId))} onChange={setGifts} />
      </>
      )}

      {tab === "pronostics" && (
      <>
      <h1 className="mt-8 font-script text-6xl text-gold-dark">Les pronostics</h1>
      {pronoQuestions.map((q) => {
        if (q.kind === "text" && q.multiline) {
          const msgs = [...pronos]
            .filter((p) => String(p.answers?.[q.id] ?? "").trim())
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          return (
            <div key={q.id} className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
              <p className="font-medium">Les petits mots pour vous</p>
              {msgs.length ? (
                <div className="mt-3 space-y-3">
                  {msgs.map((p) => (
                    <blockquote key={p.id} className="rounded-xl bg-sand/50 p-4">
                      <p className="whitespace-pre-line italic text-ink/85">« {String(p.answers?.[q.id])} »</p>
                      <footer className="mt-2 text-sm text-taupe">— {p.firstName} {p.lastName}</footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-taupe">Pas encore de petit mot.</p>
              )}
            </div>
          );
        }
        if (q.kind === "text") {
          const tally = (list: typeof pronos) => {
            const counts = new Map<string, { label: string; n: number }>();
            for (const p of list) {
              const v = String(p.answers?.[q.id] ?? "").trim();
              if (!v) continue;
              const k = v.toLocaleLowerCase("fr-FR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
              const c = counts.get(k) ?? { label: v, n: 0 };
              c.n++;
              counts.set(k, c);
            }
            return [...counts.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr"));
          };
          const chips = (top: ReturnType<typeof tally>) => (
            <div className="mt-3 flex flex-wrap gap-2">
              {top.map((c) => (
                <span key={c.label} className="rounded-full bg-sand/70 px-3 py-1 text-sm">
                  {c.label} <span className="text-taupe">× {c.n}</span>
                </span>
              ))}
            </div>
          );
          const by = q.groupBy ? pronoQuestions.find((x) => x.id === q.groupBy) : undefined;
          if (by && (by.kind === "choice" || by.kind === "select")) {
            const groups = by.options.map((o) => ({
              key: o.value,
              title: `${o.emoji ?? ""} ${q.short ?? q.label}s ${o.value === "fille" ? "de fille" : o.value === "garcon" ? "de garçon" : `· ${o.label}`}`.trim(),
              top: tally(pronos.filter((p) => p.answers?.[by.id] === o.value)),
            }));
            const others = tally(pronos.filter((p) => !by.options.some((o) => o.value === p.answers?.[by.id])));
            if (others.length) groups.push({ key: "_autres", title: "Sans sexe indiqué", top: others });
            const answered = groups.reduce((x, g) => x + g.top.reduce((y, c) => y + c.n, 0), 0);
            return (
              <div key={q.id} className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
                <p className="font-medium">{q.label}</p>
                {answered > 0 && <p className="mt-0.5 text-xs text-taupe">{answeredLabel(answered, pronos.length)}</p>}
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {groups.map((g) => (
                    <div key={g.key} className="rounded-xl bg-white/60 p-4 ring-1 ring-gold/20">
                      <p className="text-xs uppercase tracking-[0.15em] text-taupe">
                        {g.title} <span className="normal-case tracking-normal">({g.top.reduce((x, c) => x + c.n, 0)})</span>
                      </p>
                      {g.top.length ? chips(g.top) : <p className="mt-2 text-sm text-taupe">Pas encore de prénom.</p>}
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          const top = tally(pronos);
          const answered = top.reduce((x, c) => x + c.n, 0);
          return (
            <div key={q.id} className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
              <p className="font-medium">{q.label}</p>
              {answered > 0 && <p className="mt-0.5 text-xs text-taupe">{answeredLabel(answered, pronos.length)}</p>}
              {top.length ? chips(top) : <p className="mt-2 text-sm text-taupe">Pas encore de réponse.</p>}
            </div>
          );
        }
        if (q.kind !== "choice" && q.kind !== "select") {
          const DAY = 86_400_000;
          const toNum = (v: unknown): number =>
            q.kind === "date" ? Date.parse(`${v}T00:00:00Z`) / DAY
            : q.kind === "time" ? (/^(\d{2}):(\d{2})$/.test(String(v)) ? +String(v).slice(0, 2) * 60 + +String(v).slice(3) : NaN)
            : Number(v);
          const fromNum = (n: number): unknown =>
            q.kind === "date" ? new Date(Math.round(n) * DAY).toISOString().slice(0, 10)
            : q.kind === "time" ? `${String(Math.floor(Math.round(n) / 60)).padStart(2, "0")}:${String(Math.round(n) % 60).padStart(2, "0")}`
            : n;
          const vals = pronos
            .map((p) => p.answers?.[q.id])
            .filter((v) => v !== undefined && v !== null && v !== "")
            .map(toNum)
            .filter((n) => Number.isFinite(n));
          const avg = vals.length ? fromNum(vals.reduce((x, y) => x + y, 0) / vals.length) : null;
          const lo = q.kind === "number" ? "Plus petit" : "Plus tôt";
          const hi = q.kind === "number" ? "Plus grand" : "Plus tard";
          return (
            <div key={q.id} className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
              <p className="font-medium">{q.label}</p>
              {vals.length > 0 && <p className="mt-0.5 text-xs text-taupe">{answeredLabel(vals.length, pronos.length)}</p>}
              {vals.length ? (
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  {[
                    ["Moyenne", avg],
                    [lo, fromNum(Math.min(...vals))],
                    [hi, fromNum(Math.max(...vals))],
                  ].map(([l, v]) => (
                    <div key={l as string} className="rounded-xl bg-sand/60 p-3">
                      <p className="text-xs uppercase tracking-[0.15em] text-taupe">{String(l)}</p>
                      <p className="mt-1 text-lg font-medium text-gold-dark">{formatAnswer(q, v)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-taupe">Pas encore de réponse.</p>
              )}
            </div>
          );
        }
        // Base du pourcentage = réponses à CETTE question (facultative = moins que le nombre de pronostics).
        // Arrondi au plus fort reste pour que les pourcentages fassent toujours 100 %.
        const counts = q.options.map((o) => pronos.filter((p) => p.answers?.[q.id] === o.value).length);
        const total = counts.reduce((a, b) => a + b, 0);
        const pcts = roundTo100(counts);
        return (
          <div key={q.id} className="mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5">
            <p className="font-medium">{q.label}</p>
            <p className="mt-0.5 text-xs text-taupe">{answeredLabel(total, pronos.length)}</p>
            <div className="mt-3 space-y-2">
              {q.options.map((o, i) => {
                const n = counts[i];
                const pct = pcts[i];
                return (
                  <div key={o.value}>
                    <div className="flex justify-between text-sm">
                      <span>{o.emoji} {o.label}</span>
                      <span className="text-taupe"><span className="font-medium text-ink">{n} {n > 1 ? "votes" : "vote"}</span> · {pct} %</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Téléphone : une carte par pronostic */}
      <div className="mt-6 space-y-3 md:hidden">
        {sortedPronos.map((p) => (
          <div key={p.id} className="rounded-2xl border border-gold/40 bg-white/70 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">{p.firstName} {p.lastName}</p>
              <p className="shrink-0 text-xs text-taupe">{new Date(p.createdAt).toLocaleDateString("fr-FR")}</p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {tableQuestions
                .filter((q) => { const v = p.answers?.[q.id]; return v !== undefined && v !== null && v !== ""; })
                .map((q) => (
                  <div key={q.id} className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-taupe">{q.short ?? q.label}</dt>
                    <dd className="break-words">{formatAnswer(q, p.answers?.[q.id])}</dd>
                  </div>
                ))}
            </dl>
            <div className="mt-3 flex justify-end">{pronoDelete(p.id)}</div>
          </div>
        ))}
        {!pronos.length && <p className="rounded-2xl border border-gold/40 bg-white/70 p-6 text-center text-sm text-taupe">Aucun pronostic pour l'instant.</p>}
      </div>

      {/* Ordinateur : tableau complet */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-gold/40 bg-white/70 md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand text-xs uppercase tracking-[0.15em] text-taupe">
            <tr>
              <th className="p-3">Reçu le</th>
              <th className="p-3">Qui</th>
              {tableQuestions.map((q) => (
                <th key={q.id} className="p-3">{q.short ?? q.label}</th>
              ))}
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {sortedPronos.map((p) => (
                <tr key={p.id} className="border-t border-gold/20">
                  <td className="whitespace-nowrap p-3 text-taupe">{new Date(p.createdAt).toLocaleDateString("fr-FR")}</td>
                  <td className="p-3 font-medium">{p.firstName} {p.lastName}</td>
                  {tableQuestions.map((q) => (
                    <td key={q.id} className="whitespace-nowrap p-3">{formatAnswer(q, p.answers?.[q.id])}</td>
                  ))}
                  <td className="whitespace-nowrap p-3 text-right">
                    {pronoDelete(p.id)}
                  </td>
                </tr>
              ))}
            {!pronos.length && (
              <tr><td colSpan={tableQuestions.length + 3} className="p-6 text-center text-taupe">Aucun pronostic pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      </>
      )}
    </div>
  );
}
