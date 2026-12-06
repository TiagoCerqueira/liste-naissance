import { useState, type FormEvent } from "react";
import { gifts } from "../gifts";

// Empreinte SHA-256 du code d'accès (le code lui-même n'est pas dans le site).
const CODE_HASH = "c25683e055bef380af1bb029b3cfd13d770fcc41393efd937494adfa783202df";
const SESSION_KEY = "liste-naissance-admin";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function CodeGate({ onOk }: { onOk: () => void }) {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if ((await sha256(code.trim())) === CODE_HASH) {
      sessionStorage.setItem(SESSION_KEY, "1");
      onOk();
    } else setWrong(true);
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
          onChange={(e) => { setCode(e.target.value); setWrong(false); }}
          placeholder="Code"
          className="mt-6 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 text-center tracking-[0.4em] outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
        {wrong && <p className="mt-2 text-sm text-red-600">Code incorrect.</p>}
        <button className="mt-4 w-full rounded-full bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark">Entrer</button>
        <a href="#" className="mt-4 block text-sm text-taupe underline underline-offset-4">Retour au site</a>
      </form>
    </div>
  );
}
import type { Offrande } from "../store";

/** Vue pour Sophie & Tiago : sophie-go.fr/#admin */
export function Admin({ offrandes, loading, onRefresh }: { offrandes: Offrande[]; loading: boolean; onRefresh: () => void }) {
  const [ok, setOk] = useState(() => sessionStorage.getItem(SESSION_KEY) === "1");
  if (!ok) return <CodeGate onOk={() => setOk(true)} />;
  const sorted = [...offrandes].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const title = (id: string) => gifts.find((g) => g.id === id)?.title ?? id;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <a href="#" className="text-sm text-taupe underline underline-offset-4">← Retour au site</a>
      <h1 className="mt-4 font-script text-6xl text-gold-dark">Qui offre quoi</h1>
      <p className="mt-2 text-sm text-taupe">
        {offrandes.length} réponse{offrandes.length > 1 ? "s" : ""} ·{" "}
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
                <th className="p-3">Petit mot</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((o) => (
                <tr key={o.id} className="border-t border-gold/20 align-top">
                  <td className="whitespace-nowrap p-3 text-taupe">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("fr-FR") : ""}</td>
                  <td className="p-3 font-medium">{o.name}</td>
                  <td className="p-3">{title(o.giftId)}</td>
                  <td className="p-3 italic text-ink/75">{o.message}</td>
                </tr>
              ))}
              {!sorted.length && (
                <tr><td colSpan={4} className="p-6 text-center text-taupe">Aucune réservation pour l'instant.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
