import { useEffect, useRef, useState, type FormEvent } from "react";
import { parseAnswer, pronoQuestions, type PronoAnswers } from "../../amplify/functions/shared/pronos-questions";
import { submitProno } from "../store";
import { Icon } from "./Icon";

export function PronoModal({ onClose }: { onClose: () => void }) {
  const started = useRef(Date.now());
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [website, setWebsite] = useState(""); // pot de miel anti-robot
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, setState] = useState<"form" | "sending" | "done">("form");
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
    const parsed: PronoAnswers = {};
    for (const q of pronoQuestions) {
      const v = parseAnswer(q, answers[q.id]);
      if (v === null) {
        setError(q.kind === "number" ? `${q.label} : entre ${String(q.min).replace(".", ",")} et ${q.max} ${q.unit}` : `Choisissez une réponse : ${q.label}`);
        return;
      }
      parsed[q.id] = v;
    }
    setState("sending");
    setError("");
    try {
      await submitProno({ firstName: firstName.trim(), lastName: lastName.trim(), answers: parsed, website, elapsedMs: Date.now() - started.current });
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setState("form");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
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
            <Icon name="star" className="mx-auto h-12 w-12 text-gold" />
            <h2 className="mt-3 font-script text-5xl text-gold-dark">C'est noté !</h2>
            <p className="mt-4 text-ink/90">Merci {firstName} ! Réponse à la naissance… on verra qui avait vu juste 😉</p>
            <button onClick={onClose} className="mt-6 text-sm text-taupe underline underline-offset-4">Retour au site</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-taupe">Le jeu des pronostics</p>
              <h2 className="mt-1 font-script text-4xl text-gold-dark">À vous de deviner !</h2>
              <p className="mt-2 text-sm text-taupe">Vos réponses restent secrètes : seuls Sophie & Tiago les verront.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-sm font-medium">Prénom</span>
                <input required maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Nom</span>
                <input required maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1 w-full rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
              </label>
            </div>

            {/* Pot de miel anti-robot : invisible pour les humains */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            {pronoQuestions.map((q) =>
              q.kind === "number" ? (
                <label key={q.id} className="block">
                  <span className="text-sm font-medium">{q.label}</span>
                  <div className="relative mt-1">
                    <input
                      inputMode="decimal"
                      value={answers[q.id] ?? ""}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value.replace(/[^\d.,]/g, "") }))}
                      placeholder={q.placeholder}
                      className="w-full rounded-xl border border-gold/50 bg-white px-4 py-3 pr-14 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-taupe">{q.unit}</span>
                  </div>
                </label>
              ) : (
              <fieldset key={q.id}>
                <legend className="text-sm font-medium">{q.label}</legend>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {q.options.map((o) => {
                    const on = answers[q.id] === o.value;
                    return (
                      <button
                        type="button"
                        key={o.value}
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: o.value }))}
                        className={`rounded-2xl border-2 px-4 py-5 text-center transition ${on ? "border-gold bg-gold text-white shadow-lg shadow-gold/30" : "border-gold/40 bg-white hover:bg-sand"}`}
                      >
                        {o.emoji && <span className="block text-3xl">{o.emoji}</span>}
                        <span className="mt-1 block font-medium">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              ),
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              disabled={state === "sending"}
              className="w-full rounded-full bg-gold px-5 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-dark disabled:opacity-60"
            >
              {state === "sending" ? "Un instant…" : "Valider mon pronostic"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
