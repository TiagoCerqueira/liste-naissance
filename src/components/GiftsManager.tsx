import { useState, type FormEvent } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { adminGifts } from "../store";
import { useScrollLock } from "../scrollLock";
import { Icon } from "./Icon";

const CATEGORIES = ["Balades", "Chambre", "Repas", "Sommeil", "Éveil", "Soins", "Bain", "Jeux", "Vêtements", "Divers"];
const ICONS = [
  { name: "gift", label: "Cadeau" },
  { name: "stroller", label: "Poussette" },
  { name: "bed", label: "Lit" },
  { name: "chair", label: "Chaise haute" },
  { name: "bottle", label: "Biberon" },
  { name: "monitor", label: "Babyphone" },
  { name: "rocker", label: "Transat" },
  { name: "cloud", label: "Nuage" },
  { name: "drop", label: "Goutte" },
  { name: "hand", label: "Main" },
  { name: "heart", label: "Cœur" },
  { name: "star", label: "Étoile" },
  { name: "moon", label: "Lune" },
];

type Draft = {
  id?: string;
  order?: number;
  url: string;
  title: string;
  description: string;
  details: string;
  price: string;
  merchant: string;
  category: string;
  image: string;
  icon: string;
  ptTitle: string;
  ptDescription: string;
  ptDetails: string;
  extraLinks?: Gift["extraLinks"];
};

const toDraft = (g?: Gift): Draft => ({
  id: g?.id,
  order: g?.order,
  url: g?.url ?? "",
  title: g?.title ?? "",
  description: g?.description ?? "",
  details: (g?.details ?? []).join("\n"),
  price: g ? String(g.price).replace(".", ",") : "",
  merchant: g?.merchant ?? "",
  category: g?.category ?? "Divers",
  image: g?.image ?? "",
  icon: g?.icon ?? "gift",
  ptTitle: g?.pt?.title ?? "",
  ptDescription: g?.pt?.description ?? "",
  ptDetails: (g?.pt?.details ?? []).join("\n"),
  extraLinks: g?.extraLinks,
});

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

// 16 px minimum (text-base) : en dessous, l'iPhone zoome tout seul quand on touche le champ.
const input =
  "mt-1 w-full rounded-xl border border-gold/50 bg-white px-3 py-2.5 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";

function GiftForm({ code, initial, onClose, onSaved }: { code: string; initial?: Gift; onClose: () => void; onSaved: (g: Gift[]) => void }) {
  useScrollLock();
  const [d, setD] = useState<Draft>(toDraft(initial));
  const [busy, setBusy] = useState<"" | "fetch" | "translate" | "save">("");
  const [msg, setMsg] = useState("");
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setD((x) => ({ ...x, [k]: e.target.value }));

  /** Version portugaise des textes français (Amazon Translate, côté serveur). */
  const translate = async (fr: { title: string; description: string; details: string }) => {
    const pt = await adminGifts(code, "translate", {
      title: fr.title.trim(),
      description: fr.description.trim() || undefined,
      details: lines(fr.details),
    });
    return { ptTitle: pt.title ?? "", ptDescription: pt.description ?? "", ptDetails: (pt.details ?? []).join("\n") };
  };

  const translateNow = async () => {
    if (!d.title.trim()) return setMsg("Remplissez d'abord le titre en français.");
    setBusy("translate");
    setMsg("");
    try {
      const pt = await translate(d);
      setD((x) => ({ ...x, ...pt }));
      setMsg("Version portugaise remplie ✔︎ Relisez-la si besoin.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Traduction impossible. Remplissez à la main.");
    } finally {
      setBusy("");
    }
  };

  const fill = async () => {
    if (!d.url) return setMsg("Collez d'abord le lien du produit.");
    setBusy("fetch");
    setMsg("");
    try {
      const p = await adminGifts(code, "fetch", d.url);
      const next = {
        ...d,
        url: p.url || d.url,
        title: p.title ?? d.title,
        description: p.description ?? d.description,
        image: p.image ?? d.image,
        price: p.price !== undefined ? String(p.price).replace(".", ",") : d.price,
        merchant: p.merchant ?? d.merchant,
      };
      // Version portugaise générée dans la foulée (si la traduction échoue, on garde le reste).
      const pt = next.title ? await translate(next).catch(() => null) : null;
      setD(pt ? { ...next, ...pt } : next);
      const missing = [!p.title && "titre", !p.image && "image", p.price === undefined && "prix"].filter(Boolean);
      setMsg(
        (missing.length ? `Récupéré en partie : complétez ${missing.join(", ")} à la main.` : "Infos récupérées ✔︎ Vérifiez et raccourcissez le titre si besoin.") +
          (pt ? " Version portugaise remplie aussi." : next.title ? " (Version portugaise non traduite : bouton « Traduire » plus bas.)" : ""),
      );
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Impossible de lire la page. Remplissez à la main.");
    } finally {
      setBusy("");
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("save");
    setMsg("");
    try {
      // Version portugaise automatique : s'il n'y en a pas, ou si le français a changé
      // sans que le portugais ait été retouché à la main. En cas d'échec, on enregistre quand même.
      const init = toDraft(initial);
      const frChanged = (["title", "description", "details"] as const).some((k) => d[k].trim() !== init[k].trim());
      const ptUntouched = (["ptTitle", "ptDescription", "ptDetails"] as const).every((k) => d[k].trim() === init[k].trim());
      let dd = d;
      if (!d.ptTitle.trim() || (initial && frChanged && ptUntouched)) {
        const pt = await translate(d).catch(() => null);
        if (pt) dd = { ...d, ...pt };
      }
      const gift: Partial<Gift> = {
        id: d.id,
        order: d.order,
        url: d.url.trim(),
        title: d.title.trim(),
        description: d.description.trim() || undefined,
        details: lines(d.details).length ? lines(d.details) : undefined,
        price: Number(d.price.replace(",", ".").replace(/[^\d.]/g, "")),
        merchant: d.merchant.trim(),
        category: d.category,
        image: d.image.trim() || undefined,
        icon: d.icon,
        extraLinks: d.extraLinks,
        pt: {
          title: dd.ptTitle.trim(),
          description: dd.ptDescription.trim() || undefined,
          details: lines(dd.ptDetails).length ? lines(dd.ptDetails) : undefined,
        },
      };
      onSaved(await adminGifts(code, "upsert", gift));
      onClose();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erreur");
      setBusy("");
    }
  };

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-dvh items-end justify-center overscroll-none bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border-t-4 border-gold bg-cream shadow-2xl sm:max-h-full sm:rounded-3xl sm:border-4 sm:border-gold/60"
      >
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 z-10 rounded-full p-2 text-taupe hover:bg-sand">
          <Icon name="close" className="h-5 w-5" />
        </button>
        <h2 className="shrink-0 px-6 pb-2 pt-6 font-script text-4xl text-gold-dark">{initial ? "Modifier le cadeau" : "Ajouter un cadeau"}</h2>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
          <label className="mt-2 block">
            <span className="text-sm font-medium">Lien du produit</span>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row">
              <input required type="url" value={d.url} onChange={set("url")} placeholder="https://…" className={input + " mt-0"} />
              <button
                type="button"
                onClick={fill}
                disabled={busy !== ""}
                className="shrink-0 rounded-xl bg-gold px-4 py-2.5 text-sm font-medium text-white hover:bg-gold-dark disabled:opacity-60"
              >
                {busy === "fetch" ? "Lecture…" : "Remplir depuis le lien"}
              </button>
            </div>
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_140px]">
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium">Titre</span>
                <input required maxLength={150} value={d.title} onChange={set("title")} className={input} />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Description <span className="font-light text-taupe">(facultatif)</span></span>
                <textarea rows={2} maxLength={500} value={d.description} onChange={set("description")} className={input} />
              </label>
            </div>
            <div className="flex h-[140px] items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-white">
              {d.image ? (
                <img src={d.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2" />
              ) : (
                <Icon name={d.icon} className="h-14 w-14 text-gold" />
              )}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-sm font-medium">Prix (€)</span>
              <input required inputMode="decimal" value={d.price} onChange={set("price")} className={input} />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Marchand</span>
              <input value={d.merchant} onChange={set("merchant")} className={input} />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Catégorie</span>
              <input list="categories" value={d.category} onChange={set("category")} className={input} />
              <datalist id="categories">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="mt-3 block">
            <span className="text-sm font-medium">Image (lien) <span className="font-light text-taupe">— sinon une icône s'affiche</span></span>
            <input value={d.image} onChange={set("image")} placeholder="https://…jpg" className={input} />
          </label>
          <div className="mt-3">
            <span className="text-sm font-medium">Icône de secours</span>
            <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {ICONS.map((i) => (
                <button
                  type="button"
                  key={i.name}
                  onClick={() => setD((x) => ({ ...x, icon: i.name }))}
                  aria-pressed={d.icon === i.name}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm ${d.icon === i.name ? "border-gold bg-gold text-white" : "border-gold/40 text-gold-dark hover:bg-sand"}`}
                >
                  <Icon name={i.name} className="h-5 w-5 shrink-0" /> {i.label}
                </button>
              ))}
            </div>
          </div>
          <label className="mt-3 block">
            <span className="text-sm font-medium">Détails <span className="font-light text-taupe">(une ligne par détail, facultatif)</span></span>
            <textarea rows={2} value={d.details} onChange={set("details")} className={input} />
          </label>

          <details className="mt-4 rounded-xl border border-gold/30 bg-white/60 p-3" open={Boolean(d.ptTitle)}>
            <summary className="cursor-pointer text-sm font-medium">🇵🇹 Version portugaise <span className="font-light text-taupe">(traduite automatiquement, modifiable)</span></summary>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={translateNow}
                disabled={busy !== ""}
                className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand disabled:opacity-60"
              >
                {busy === "translate" ? "Traduction…" : d.ptTitle ? "Retraduire depuis le français" : "Traduire depuis le français"}
              </button>
              <span className="text-xs text-taupe">Faite aussi à l'enregistrement si le français a changé.</span>
            </div>
            <label className="mt-2 block">
              <span className="text-sm">Título</span>
              <input value={d.ptTitle} onChange={set("ptTitle")} className={input} />
            </label>
            <label className="mt-2 block">
              <span className="text-sm">Descrição</span>
              <textarea rows={2} value={d.ptDescription} onChange={set("ptDescription")} className={input} />
            </label>
            <label className="mt-2 block">
              <span className="text-sm">Detalhes (uma linha por detalhe)</span>
              <textarea rows={2} value={d.ptDetails} onChange={set("ptDetails")} className={input} />
            </label>
          </details>
        </div>

        {/* Toujours visible en bas de l'écran, seul le contenu au-dessus défile. */}
        <div className="shrink-0 border-t border-gold/30 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {msg && <p role="status" className="mb-3 text-sm text-gold-dark">{msg}</p>}
          <div className="flex gap-3">
            <button disabled={busy !== ""} className="flex-1 rounded-full bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark disabled:opacity-60">
              {busy === "save" ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button type="button" onClick={onClose} className="rounded-full border border-taupe/40 px-5 py-3 text-sm text-taupe">
              Annuler
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function GiftsManager({
  code,
  gifts,
  reservedIds,
  onChange,
}: {
  code: string;
  gifts: Gift[];
  reservedIds: Set<string>;
  onChange: (g: Gift[]) => void;
}) {
  const [editing, setEditing] = useState<Gift | "new" | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const remove = async (id: string) => {
    setBusy(id);
    try {
      onChange(await adminGifts(code, "delete", id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const a = gifts[i];
    const b = gifts[i + dir];
    if (!a || !b) return;
    setBusy(a.id);
    try {
      const oa = a.order ?? i * 10;
      const ob = b.order ?? (i + dir) * 10;
      await adminGifts(code, "upsert", { ...b, order: oa === ob ? oa - dir : oa });
      onChange(await adminGifts(code, "upsert", { ...a, order: ob }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-script text-5xl leading-tight text-gold-dark sm:text-6xl">Les cadeaux</h1>
          <p className="mt-1 text-sm text-taupe">Ajouter, modifier, réordonner ou supprimer les cadeaux de la liste.</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-white hover:bg-gold-dark"
        >
          <Icon name="gift" className="h-4 w-4" /> Ajouter un cadeau
        </button>
      </div>
      <ul className="mt-6 overflow-hidden rounded-2xl border border-gold/40 bg-white/70 text-sm">
        {gifts.map((g, i) => (
          <li key={g.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-gold/20 p-3 first:border-t-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sand">
              {g.image ? (
                <img src={g.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-contain mix-blend-multiply" />
              ) : (
                <Icon name={g.icon} className="h-7 w-7 text-gold" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{g.title}</p>
              <p className="text-xs text-taupe">
                {g.category} · {g.merchant}
                {reservedIds.has(g.id) && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-gold-dark">réservé</span>}
                {!g.pt?.title && <span className="ml-2 text-taupe/70">· pas de version PT</span>}
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap text-gold-dark">{euros(g.price)}</span>
            <div className="flex w-full justify-end sm:w-auto">
              {confirm === g.id ? (
                <span className="inline-flex gap-2">
                  <button onClick={() => remove(g.id)} className="rounded-full bg-red-500/90 px-3 py-1 text-xs text-white hover:bg-red-600">
                    {busy === g.id ? "…" : "Oui, supprimer"}
                  </button>
                  <button onClick={() => setConfirm(null)} className="rounded-full border border-taupe/40 px-3 py-1 text-xs text-taupe">
                    Non
                  </button>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <button title="Monter" disabled={i === 0 || busy !== null} onClick={() => move(i, -1)} className="rounded-full px-2 py-1 text-taupe hover:bg-sand disabled:opacity-30">↑</button>
                  <button title="Descendre" disabled={i === gifts.length - 1 || busy !== null} onClick={() => move(i, 1)} className="rounded-full px-2 py-1 text-taupe hover:bg-sand disabled:opacity-30">↓</button>
                  <button onClick={() => setEditing(g)} className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold-dark hover:bg-sand">
                    Modifier
                  </button>
                  <button onClick={() => setConfirm(g.id)} className="rounded-full border border-red-300 px-3 py-1 text-xs text-red-500 hover:bg-red-50">
                    Supprimer
                  </button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editing && (
        <GiftForm code={code} initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={onChange} />
      )}
    </section>
  );
}
