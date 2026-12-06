import { gifts } from "../gifts";
import { euros } from "../format";
import type { Offrande } from "../store";

/** Vue pour Sophie & Tiago : sophie-go.fr/#admin */
export function Admin({ offrandes, loading, onRefresh }: { offrandes: Offrande[]; loading: boolean; onRefresh: () => void }) {
  const sorted = [...offrandes].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const title = (id: string) => gifts.find((g) => g.id === id)?.title ?? id;
  const total = offrandes.reduce((s, o) => s + (o.amount ?? 0), 0);

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <a href="#" className="text-sm text-taupe underline underline-offset-4">← Retour au site</a>
      <h1 className="mt-4 font-script text-6xl text-gold-dark">Qui offre quoi</h1>
      <p className="mt-2 text-sm text-taupe">
        {offrandes.length} réponse{offrandes.length > 1 ? "s" : ""} · {euros(total)} de participations promises ·{" "}
        <button onClick={onRefresh} className="underline">Actualiser</button>
      </p>
      {loading ? (
        <p className="mt-8">Chargement…</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-gold/40 bg-white/70">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand text-xs uppercase tracking-[0.15em] text-taupe">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Qui</th>
                <th className="p-3">Cadeau</th>
                <th className="p-3">Montant</th>
                <th className="p-3">Petit mot</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((o) => (
                <tr key={o.id} className="border-t border-gold/20 align-top">
                  <td className="whitespace-nowrap p-3 text-taupe">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("fr-FR") : ""}</td>
                  <td className="p-3 font-medium">{o.name}</td>
                  <td className="p-3">{title(o.giftId)}</td>
                  <td className="whitespace-nowrap p-3">{o.kind === "participation" ? euros(o.amount ?? 0) : "Réservé"}</td>
                  <td className="p-3 italic text-ink/75">{o.message}</td>
                </tr>
              ))}
              {!sorted.length && (
                <tr><td colSpan={5} className="p-6 text-center text-taupe">Aucune réservation pour l'instant.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
