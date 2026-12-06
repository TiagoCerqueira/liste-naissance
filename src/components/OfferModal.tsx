import { useEffect, useState, type FormEvent } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { Icon } from "./Icon";

type Props = {
  gift: Gift;
  onClose: () => void;
  onSubmit: (data: { name: string; message: string }) => Promise<void>;
};

export function OfferModal({ gift, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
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
    setState("sending");
    setError("");
    try {
      await onSubmit({ name: name.trim(), message: message.trim() });
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setState("error");
    }
  };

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
            <h2 className="mt-3 font-script text-5xl text-gold-dark">Merci !</h2>
            <div className="mt-4 space-y-4 text-ink/90">
              <p>« {gift.title} » est réservé de la part de {name}, personne d'autre ne pourra l'offrir.</p>
              <a
                href={gift.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark"
              >
                <Icon name="bag" className="h-4 w-4" /> Commander chez {gift.merchant}
              </a>
            </div>
            <button onClick={onClose} className="mt-6 text-sm text-taupe underline underline-offset-4">Retour à la liste</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-taupe">Offrir</p>
              <h2 className="mt-1 font-script text-4xl text-gold-dark">{gift.title}</h2>
              <p className="mt-2 text-sm text-taupe">
                Nous le marquons comme réservé ; vous le commandez ensuite vous-même chez {gift.merchant} ({euros(gift.price)}).
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-medium">De la part de <span className="font-light text-taupe">(une ou plusieurs personnes)</span></span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                placeholder="Marie, Paul et les enfants"
              />
            </label>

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
              {state === "sending" ? "Un instant…" : "Je réserve ce cadeau"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
