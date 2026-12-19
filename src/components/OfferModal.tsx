import { useEffect, useState, type FormEvent } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { giftText } from "../gifts";
import { useLang, useT } from "../i18n";
import { Icon } from "./Icon";
import { useScrollLock } from "../scrollLock";

type Props = {
  gift: Gift;
  onClose: () => void;
  onSubmit: (data: { name: string; message: string }) => Promise<void>;
};

export function OfferModal({ gift, onClose, onSubmit }: Props) {
  const t = useT();
  const lang = useLang();
  const title = giftText(gift, lang).title;
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"form" | "sending" | "done" | "error">("form");
  const [error, setError] = useState("");

  useScrollLock();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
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
      setError(err instanceof Error ? err.message : t.genericError);
      setState("error");
    }
  };

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-dvh overscroll-none items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92dvh] overscroll-contain pb-[max(2rem,env(safe-area-inset-bottom))] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-cream px-7 pt-7 shadow-2xl sm:pb-7 sm:rounded-3xl sm:border-4 sm:border-gold/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label={t.close} className="absolute right-4 top-4 rounded-full p-2 text-taupe hover:bg-sand">
          <Icon name="close" className="h-5 w-5" />
        </button>

        {state === "done" ? (
          <div className="py-6 text-center">
            <Icon name="heart" className="mx-auto h-12 w-12 text-gold" />
            <h2 className="mt-3 font-script text-5xl text-gold-dark">{t.thanks}</h2>
            <div className="mt-4 space-y-4 text-ink/90">
              <p>{t.reservedFor(title, name)}</p>
              <a
                href={gift.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white hover:bg-gold-dark"
              >
                <Icon name="bag" className="h-4 w-4" /> {t.orderAt(gift.merchant)}
              </a>
            </div>
            <button onClick={onClose} className="mt-6 text-sm text-taupe underline underline-offset-4">{t.backToList}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-taupe">{t.offer}</p>
              <h2 className="mt-1 font-script text-4xl text-gold-dark">{title}</h2>
              <p className="mt-2 text-sm text-taupe">
                {t.offerExplain(gift.merchant, euros(gift.price, t.locale))}
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-medium">{t.fromLabel} <span className="font-light text-taupe">{t.fromHint}</span></span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                placeholder={t.fromPlaceholder}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">{t.noteLabel} <span className="font-light text-taupe">{t.optional}</span></span>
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
              {state === "sending" ? t.sending : t.reserveBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
