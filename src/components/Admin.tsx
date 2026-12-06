import { useCallback, useEffect, useState, type FormEvent } from "react";
import { gifts } from "../gifts";
import { adminCancel, adminList, type Offrande } from "../store";

const SESSION_KEY = "liste-naissance-admin";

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
  const [code, setCode] = useState(() => sessionStorage.getItem(SESSION_KEY) ?? "");
  const [rows, setRows] = useState<Offrande[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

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

  const load = useCallback(async (c: string) => {
    setBusy(true);
    setError("");
    try {
      const list = await adminList(c);
      sessionStorage.setItem(SESSION_KEY, c);
      setCode(c);
      setRows(list);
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
  const title = (id: string) => gifts.find((g) => g.id === id)?.title ?? id;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <a href="/" className="text-sm text-taupe underline underline-offset-4">← Retour au site</a>
      <h1 className="mt-4 font-script text-6xl text-gold-dark">Qui offre quoi</h1>
      <p className="mt-2 text-sm text-taupe">
        {rows.length} réservation{rows.length > 1 ? "s" : ""} sur {gifts.length} cadeaux ·{" "}
        <button onClick={() => load(code)} className="underline">{busy ? "…" : "Actualiser"}</button>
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
    </div>
  );
}
