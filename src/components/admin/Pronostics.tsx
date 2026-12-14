import { useState } from "react";
import type { Prono } from "../../store";
import { formatAnswer, pronoQuestions, type PronoQuestion } from "../../../amplify/functions/shared/pronos-questions";
import { AdminLink, PageTitle } from "./ui";

const tableQuestions = pronoQuestions.filter((q) => !(q.kind === "text" && q.multiline));
const statQuestions = pronoQuestions.filter((q) => q.kind !== "text");
const nameQuestions = pronoQuestions.filter((q) => q.kind === "text" && !q.multiline);
const msgQuestions = pronoQuestions.filter((q) => q.kind === "text" && q.multiline);

/** Sous-pages de /la-famille/pronostics. */
export const PRONO_TABS = [
  { key: "", label: "Résumé" },
  { key: "/prenoms", label: "Prénoms" },
  { key: "/mots", label: "Mots" },
  { key: "/reponses", label: "Réponses" },
] as const;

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

const card = "mt-4 rounded-2xl border border-gold/40 bg-white/70 p-5";

/** Pour la page d'accueil : part de « fille » / « garçon ». */
export function sexeSplit(pronos: Prono[]) {
  const q = pronoQuestions.find((x) => x.id === "sexe");
  if (!q || (q.kind !== "choice" && q.kind !== "select")) return [];
  const counts = q.options.map((o) => pronos.filter((p) => p.answers?.[q.id] === o.value).length);
  const pcts = roundTo100(counts);
  return q.options.map((o, i) => ({ emoji: o.emoji ?? "", label: o.label, pct: pcts[i], n: counts[i] }));
}

function Messages({ q, pronos }: { q: PronoQuestion; pronos: Prono[] }) {
  const msgs = [...pronos]
    .filter((p) => String(p.answers?.[q.id] ?? "").trim())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return msgs.length ? (
    <div className="mt-4 space-y-3">
      {msgs.map((p) => (
        <blockquote key={p.id} className="rounded-2xl border border-gold/40 bg-white/70 p-5">
          <p className="whitespace-pre-line italic text-ink/85">« {String(p.answers?.[q.id])} »</p>
          <footer className="mt-2 text-sm text-taupe">
            — {p.firstName} {p.lastName} · {new Date(p.createdAt).toLocaleDateString("fr-FR")}
          </footer>
        </blockquote>
      ))}
    </div>
  ) : (
    <p className={`${card} text-center text-sm text-taupe`}>Pas encore de petit mot.</p>
  );
}

function Names({ q, pronos }: { q: PronoQuestion; pronos: Prono[] }) {
  if (q.kind !== "text") return null;
  const tally = (list: Prono[]) => {
    const counts = new Map<string, { label: string; n: number }>();
    for (const p of list) {
      const v = String(p.answers?.[q.id] ?? "").trim();
      if (!v) continue;
      const k = v.toLocaleLowerCase("fr-FR").normalize("NFD").replace(/[̀-ͯ]/g, "");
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
      <div className={card}>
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
    <div className={card}>
      <p className="font-medium">{q.label}</p>
      {answered > 0 && <p className="mt-0.5 text-xs text-taupe">{answeredLabel(answered, pronos.length)}</p>}
      {top.length ? chips(top) : <p className="mt-2 text-sm text-taupe">Pas encore de réponse.</p>}
    </div>
  );
}

function Stat({ q, pronos }: { q: PronoQuestion; pronos: Prono[] }) {
  if (q.kind === "text") return null;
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
      <div className={card}>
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
    <div className={card}>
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
}

function Responses({ pronos, onDelete }: { pronos: Prono[]; onDelete: (id: string) => Promise<void> }) {
  const [confirm, setConfirm] = useState<string | null>(null);
  const sorted = [...pronos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const del = (id: string) =>
    confirm === id ? (
      <span className="inline-flex gap-2">
        <button onClick={() => onDelete(id).finally(() => setConfirm(null))} className="rounded-full bg-red-500/90 px-3 py-1 text-xs text-white hover:bg-red-600">Oui, supprimer</button>
        <button onClick={() => setConfirm(null)} className="rounded-full border border-taupe/40 px-3 py-1 text-xs text-taupe">Non</button>
      </span>
    ) : (
      <button onClick={() => setConfirm(id)} className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand">Supprimer</button>
    );
  return (
    <>
      {/* Téléphone : une carte par pronostic */}
      <div className="mt-4 space-y-3 md:hidden">
        {sorted.map((p) => (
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
            <div className="mt-3 flex justify-end">{del(p.id)}</div>
          </div>
        ))}
        {!pronos.length && <p className="rounded-2xl border border-gold/40 bg-white/70 p-6 text-center text-sm text-taupe">Aucun pronostic pour l'instant.</p>}
      </div>

      {/* Ordinateur : tableau complet */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-gold/40 bg-white/70 md:block">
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
            {sorted.map((p) => (
              <tr key={p.id} className="border-t border-gold/20">
                <td className="whitespace-nowrap p-3 text-taupe">{new Date(p.createdAt).toLocaleDateString("fr-FR")}</td>
                <td className="p-3 font-medium">{p.firstName} {p.lastName}</td>
                {tableQuestions.map((q) => (
                  <td key={q.id} className="whitespace-nowrap p-3">{formatAnswer(q, p.answers?.[q.id])}</td>
                ))}
                <td className="whitespace-nowrap p-3 text-right">{del(p.id)}</td>
              </tr>
            ))}
            {!pronos.length && (
              <tr><td colSpan={tableQuestions.length + 3} className="p-6 text-center text-taupe">Aucun pronostic pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** /la-famille/pronostics : résumé, prénoms, petits mots et réponses une par une, chacun sur sa sous-page. */
export function Pronostics({ sub, pronos, onDelete }: { sub: string; pronos: Prono[]; onDelete: (id: string) => Promise<void> }) {
  const nMsgs = pronos.filter((p) => msgQuestions.some((q) => String(p.answers?.[q.id] ?? "").trim())).length;
  const counts: Record<string, number | undefined> = { "/mots": nMsgs, "/reponses": pronos.length };
  return (
    <>
      <PageTitle title="Les pronostics" subtitle={`${pronos.length} pronostic${pronos.length > 1 ? "s" : ""} reçu${pronos.length > 1 ? "s" : ""}`} />
      <div className="mt-5">
        <div className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-2">
          {PRONO_TABS.map((t) => (
            <AdminLink
              key={t.key}
              to={`/pronostics${t.key}`}
              aria-current={sub === t.key ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-1 py-2 text-center text-[13px] transition sm:px-4 sm:text-sm ${
                sub === t.key ? "bg-gold text-white" : "bg-white/70 text-ink/80 ring-1 ring-gold/40 hover:bg-sand"
              }`}
            >
              {t.label}
              {counts[t.key] !== undefined && <span className={`ml-1.5 text-xs ${sub === t.key ? "text-white/80" : "text-taupe"}`}>{counts[t.key]}</span>}
            </AdminLink>
          ))}
        </div>
      </div>

      {sub === "" && statQuestions.map((q) => <Stat key={q.id} q={q} pronos={pronos} />)}
      {sub === "/prenoms" && nameQuestions.map((q) => <Names key={q.id} q={q} pronos={pronos} />)}
      {sub === "/mots" && msgQuestions.map((q) => <Messages key={q.id} q={q} pronos={pronos} />)}
      {sub === "/reponses" && <Responses pronos={pronos} onDelete={onDelete} />}
    </>
  );
}
