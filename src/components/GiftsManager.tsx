import { useState, type FormEvent } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { adminGifts } from "../store";
import { Icon } from "./Icon";

const CATEGORIES = ["Balades", "Chambre", "Repas", "Sommeil", "Éveil", "Soins", "Bain", "Jeux", "Vêtements", "Divers"];
const ICONS = ["gift", "stroller", "bed", "chair", "bottle", "monitor", "rocker", "cloud", "drop", "hand", "heart", "star", "moon"];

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

const input =
  "mt-1 w-full rounded-xl border border-gold/50 bg-white px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";

function GiftForm({ code, initial, onClose, onSaved }: { code: string; initial?: Gift; onClose: () => void; onSaved: (g: Gift[]) => void }) {
  const [d, setD] = useState<Draft>(toDraft(initial));
  const [busy, setBusy] = useState<"" | "fetch" | "save">("");
  const [msg, setMsg] = useState("");
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setD((x) => ({ ...x, [k]: e.target.value }));

  const fill = async () => {
    if (!d.url) return setMsg("Collez d'abord le lien du produit.");
    setBusy("fetch");
    setMsg("");
    try {
      const p = await adminGifts(code, "fetch", d.url);
      setD((x) => ({
        ...x,
        url: p.url || x.url,
        title: p.title ?? x.title,
        description: p.description ?? x.description,
        image: p.image ?? x.image,
        price: p.price !== undefined ? String(p.price).replace(".", ",") : x.price,
        merchant: p.merchant ?? x.merchant,
      }));
      const missing = [!p.title && "titre", !p.image && "image", p.price === undefined && "prix"].filter(Boolean);
      setMsg(missing.length ? `Récupéré en partie : complétez ${missing.join(", ")} à la main.` : "Infos récupérées ✔︎ Vérifiez et raccourcissez le titre si besoin.");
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
          title: d.ptTitle.trim(),
          description: d.ptDescription.trim() || undefined,
          details: lines(d.ptDetails).length ? lines(d.ptDetails) : undefined,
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
    <div className="fixed inset-x-0 top-0 z-50 flex h-dvh items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-cream p-6 shadow-2xl sm:rounded-3xl sm:border-4 sm:border-gold/60"
      >
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 rounded-full p-2 text-taupe hover:bg-sand">
          <Icon name="close" className="h-5 w-5" />
        </button>
        <h2 className="font-script text-4xl text-gold-dark">{initial ? "Modifier le cadeau" : "Ajouter un cadeau"}</h2>

        <label className="mt-4 block">
          <span className="text-sm font-medium">Lien du produit</span>
          <div className="mt-1 flex gap-2">
            <input required type="url" value={d.url} onChange={set("url")} placeholder="https://…" className={input + " mt-0"} />
            <button
              type="button"
              onClick={fill}
              disabled={busy !== ""}
              className="shrink-0 rounded-xl bg-gold px-4 text-sm font-medium text-white hover:bg-gold-dark disabled:opacity-60"
            >
              {busy === "fetch" ? "Lecture…" : "Remplir depuis le lien"}
            </button>
          </div>
        </label>
        {msg && <p className="mt-2 text-sm text-gold-dark">{msg}</p>}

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
          <div className="mt-1 flex flex-wrap gap-1.5">
            {ICONS.map((i) => (
              <button
                type="button"
                key={i}
                onClick={() => setD((x) => ({ ...x, icon: i }))}
                className={`rounded-lg border p-1.5 ${d.icon === i ? "border-gold bg-gold text-white" : "border-gold/40 text-gold-dark hover:bg-sand"}`}
              >
                <Icon name={i} className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>
        <label className="mt-3 block">
          <span className="text-sm font-medium">Détails <span className="font-light text-taupe">(une ligne par détail, facultatif)</span></span>
          <textarea rows={2} value={d.details} onChange={set("details")} className={input} />
        </label>

        <details className="mt-4 rounded-xl border border-gold/30 bg-white/60 p-3" open={Boolean(d.ptTitle)}>
          <summary className="cursor-pointer text-sm font-medium">🇵🇹 Version portugaise <span className="font-light text-taupe">(sinon le texte français s'affiche)</span></summary>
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

        <div className="mt-5 flex gap-3">
          <button disabled={busy !== ""} className="flex-1 rounded-full bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark disabled:opacity-60">
            {busy === "save" ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" onClick={onClose} className="rounded-full border border-taupe/40 px-5 py-3 text-sm text-taupe">
            Annuler
          </button>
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
      <div className="mt-14 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-script text-5xl text-gold-dark">Les cadeaux</h2>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-white hover:bg-gold-dark"
        >
          <Icon name="gift" className="h-4 w-4" /> Ajouter un cadeau
        </button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-gold/40 bg-white/70">
        <table className="w-full text-left text-sm">
          <tbody>
            {gifts.map((g, i) => (
              <tr key={g.id} className="border-t border-gold/20 first:border-t-0">
                <td className="w-14 p-2">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-sand">
                    {g.image ? (
                      <img src={g.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-contain mix-blend-multiply" />
                    ) : (
                      <Icon name={g.icon} className="h-7 w-7 text-gold" />
                    )}
                  </div>
                </td>
                <td className="p-2">
                  <p className="font-medium">{g.title}</p>
                  <p className="text-xs text-taupe">
                    {g.category} · {g.merchant}
                    {reservedIds.has(g.id) && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-gold-dark">réservé</span>}
                    {!g.pt?.title && <span className="ml-2 text-taupe/70">· pas de version PT</span>}
                  </p>
                </td>
                <td className="whitespace-nowrap p-2 text-gold-dark">{euros(g.price)}</td>
                <td className="whitespace-nowrap p-2 text-right">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <GiftForm code={code} initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={onChange} />
      )}
    </section>
  );
}
