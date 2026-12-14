import { useState } from "react";
import type { Gift } from "../../gifts";
import type { Offrande } from "../../store";
import { PageTitle } from "./ui";

/** /la-famille/reservations : qui offre quoi, avec annulation. */
export function Reservations({ rows, gifts, onCancel }: { rows: Offrande[]; gifts: Gift[]; onCancel: (giftId: string) => Promise<void> }) {
  const [confirm, setConfirm] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const sorted = [...rows].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const title = (id: string) => gifts.find((g) => g.id === id)?.title ?? id;
  const date = (o: Offrande) => (o.createdAt ? new Date(o.createdAt).toLocaleDateString("fr-FR") : "");

  const cancel = async (giftId: string) => {
    setCancelling(giftId);
    try {
      await onCancel(giftId);
    } finally {
      setCancelling(null);
      setConfirm(null);
    }
  };

  const action = (o: Offrande) =>
    confirm === o.giftId ? (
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
    );

  return (
    <>
      <PageTitle title="Qui offre quoi" subtitle={`${rows.length} réservation${rows.length > 1 ? "s" : ""} sur ${gifts.length} cadeaux`} />

      {/* Téléphone : une carte par réservation */}
      <div className="mt-6 space-y-3 md:hidden">
        {sorted.map((o) => (
          <div key={o.giftId} className="rounded-2xl border border-gold/40 bg-white/70 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">{o.name}</p>
              <p className="shrink-0 text-xs text-taupe">{date(o)}</p>
            </div>
            <p className="mt-1 text-sm text-gold-dark">{title(o.giftId)}</p>
            {o.message && <p className="mt-2 whitespace-pre-line text-sm italic text-ink/75">« {o.message} »</p>}
            <div className="mt-3 flex justify-end">{action(o)}</div>
          </div>
        ))}
        {!sorted.length && <p className="rounded-2xl border border-gold/40 bg-white/70 p-6 text-center text-sm text-taupe">Aucune réservation pour l'instant.</p>}
      </div>

      {/* Ordinateur : tableau */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-gold/40 bg-white/70 md:block">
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
                <td className="whitespace-nowrap p-3 text-taupe">{date(o)}</td>
                <td className="p-3 font-medium">{o.name}</td>
                <td className="p-3">{title(o.giftId)}</td>
                <td className="p-3 italic text-ink/75">{o.message}</td>
                <td className="whitespace-nowrap p-3 text-right">{action(o)}</td>
              </tr>
            ))}
            {!sorted.length && (
              <tr><td colSpan={5} className="p-6 text-center text-taupe">Aucune réservation pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
