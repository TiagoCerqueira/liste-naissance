import { useEffect, useState, type FormEvent } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { config } from "../config";
import { Icon } from "./Icon";

type Props = {
  gift: Gift;
  remaining: number;
  onClose: () => void;
  onSubmit: (data: { name: string; message: string; amount?: number }) => Promise<void>;
};

export function OfferModal({ gift, remaining, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [state, setState] = useState<"form" | "sending" | "done" | "error">("form");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = gift.shared ? Number(amount.replace(",", ".")) : undefined;
    if (gift.shared && (!value || value <= 0)) {
      setError("Indiquez un montant.");
      return;
    }
    setState("sending");
    setError("");
    try {
      await onSubmit({ name: name.trim(), message: message.trim(), amount: value });
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setState("error");
    }
  };

  const p = config.payment;
  const hasPayment = Boolean(p.lydia || p.paypal || p.iban);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-cream p-7 shadow-2xl sm:rounded-3xl sm:border-4 sm:border-gold/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 rounded-full p-2 text-taupe hover:bg-sand">
          <Icon name="close" className="h-5 w-5" />
        </button>

        {state === "done" ? (
          <div className="py-6 text-center">
            <Icon name="heart" className="mx-auto h-12 w-12 text-gold" />
            <h2 className="mt-3 font-script text-5xl text-gold-dark">Merci {name.split(" ")[0]} !</h2>
            {gift.shared ? (
              <div className="mt-4 space-y-3 text-ink/90">
                <p>Votre participation de {euros(Number(amount.replace(",", ".")))} pour « {gift.title} » est bien notée.</p>
                {hasPayment ? (
                  <div className="space-y-2 rounded-2xl border border-gold/40 bg-white/70 p-4 text-sm">
                    <p className="font-medium">Pour nous l'envoyer :</p>
                    {p.lydia && <a className="block underline decoration-gold underline-offset-4" href={p.lydia} target="_blank" rel="noopener noreferrer">Lien de cagnotte / Lydia</a>}
                    {p.paypal && <a className="block underline decoration-gold underline-offset-4" href={p.paypal} target="_blank" rel="noopener noreferrer">PayPal</a>}
                    {p.iban && <p>Virement : <span className="select-all font-medium">{p.iban}</span></p>}
                  </div>
                ) : (
                  <p className="text-sm text-taupe">Nous vous enverrons les détails pour nous la faire parvenir.</p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-ink/90">
                <p>« {gift.title} » est réservé à votre nom, personne d'autre ne pourra l'offrir.</p>
                <a
                  href={gift.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark"
                >
                  <Icon name="bag" className="h-4 w-4" /> Commander chez {gift.merchant}
                </a>
              </div>
            )}
            <button onClick={onClose} className="mt-6 text-sm text-taupe underline underline-offset-4">Retour à la liste</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-taupe">{gift.shared ? "Participer à" : "Offrir"}</p>
              <h2 className="mt-1 font-script text-4xl text-gold-dark">{gift.title}</h2>
              <p className="mt-2 text-sm text-taupe">
                {gift.shared
                  ? `Cadeau à plusieurs. Il reste ${euros(remaining)} à réunir : participez du montant que vous souhaitez.`
                  : `Nous le marquons comme réservé ; vous le commandez ensuite vous-même chez ${gift.merchant} (${euros(gift.price)}).`}
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-medium">Votre prénom et nom</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                placeholder="Tante Marie"
              />
            </label>

            {gift.shared && (
              <label className="block">
                <span className="text-sm font-medium">Montant de votre participation</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[30, 50, 100, 200].map((v) => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => setAmount(String(v))}
                      className={`rounded-full border px-4 py-1.5 text-sm transition ${amount === String(v) ? "border-gold bg-gold text-white" : "border-gold/50 hover:bg-sand"}`}
                    >
                      {v} €
                    </button>
                  ))}
                </div>
                <div className="relative mt-2">
                  <input
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
                    className="w-full rounded-xl border border-gold/50 bg-white px-4 py-3 pr-10 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                    placeholder="Autre montant"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-taupe">€</span>
                </div>
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium">Un petit mot pour nous ? <span className="font-light text-taupe">(facultatif)</span></span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                rows={3}
                className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
              />
            </label>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              disabled={state === "sending"}
              className="w-full rounded-full bg-gold px-5 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-dark disabled:opacity-60"
            >
              {state === "sending" ? "Un instant…" : gift.shared ? "Je participe" : "Je réserve ce cadeau"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
