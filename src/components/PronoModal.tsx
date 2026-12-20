import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatDate, isEmpty, parseAnswer, pronoQuestions, type PronoAnswers, type PronoQuestion } from "../../amplify/functions/shared/pronos-questions";
import { submitProno } from "../store";
import { useLang, useT } from "../i18n";
import { Icon } from "./Icon";
import { useScrollLock } from "../scrollLock";

export function PronoModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const lang = useLang();
  const L = (x: { label: string; labelPt?: string }) => (lang === "pt" && x.labelPt) || x.label;
  const started = useRef(Date.now());
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [website, setWebsite] = useState(""); // pot de miel anti-robot
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, setState] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState("");

  useScrollLock();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const inputCls = "mt-2 block min-h-[3.25rem] w-full appearance-none rounded-xl border border-gold/50 bg-white px-4 py-3 text-left outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";
  const opt = (q: PronoQuestion) => (q.optional && q.kind === "text" && q.multiline ? <span className="font-light text-taupe"> {t.optional}</span> : null);
  const field = (q: PronoQuestion) =>
    q.kind === "text" && q.multiline ? (
      <label key={q.id} className="block">
        <span className="text-sm font-medium">{L(q)}{opt(q)}</span>
        <textarea
          rows={4}
          maxLength={q.maxLength}
          placeholder={(lang === "pt" && q.placeholderPt) || q.placeholder}
          value={answers[q.id] ?? ""}
          onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
          className={inputCls + " resize-y leading-relaxed"}
        />
      </label>
    ) : q.kind === "select" ? (
      <label key={q.id} className="block">
        <span className="text-sm font-medium">{L(q)}{opt(q)}</span>
        <div className="relative">
          <select
            value={answers[q.id] ?? ""}
            onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
            className={inputCls + " pr-12 " + (answers[q.id] ? "" : "text-taupe")}
          >
            <option value="" disabled>{t.choose}</option>
            {q.options.map((o) => (
              <option key={o.value} value={o.value} className="text-ink">{o.emoji ? `${o.emoji} ` : ""}{L(o)}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-gold-dark">▾</span>
        </div>
      </label>
    ) : (
      q.kind === "text" || q.kind === "date" || q.kind === "time" ? (
                <label key={q.id} className="block">
                  <span className="text-sm font-medium">{L(q)}</span>
                  <input
                    type={q.kind}
                    {...(q.kind === "text" ? { maxLength: q.maxLength, placeholder: (lang === "pt" && q.placeholderPt) || q.placeholder } : {})}
                    {...(q.kind === "date" ? { min: q.min, max: q.max } : {})}
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    className="mt-2 block min-h-[3.25rem] w-full appearance-none text-left [&::-webkit-date-and-time-value]:text-left rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                  />
                </label>
              ) : q.kind === "number" ? (
                <label key={q.id} className="block">
                  <span className="text-sm font-medium">{L(q)}</span>
                  <div className="relative mt-2">
                    <input
                      inputMode="decimal"
                      value={answers[q.id] ?? ""}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value.replace(/[^\d.,]/g, "") }))}
                      placeholder={q.placeholder}
                      className="block min-h-[3.25rem] w-full rounded-xl border border-gold/50 bg-white px-4 py-3 pr-14 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-taupe">{q.unit}</span>
                  </div>
                </label>
              ) : (
              <fieldset key={q.id}>
                <legend className="text-sm font-medium">{L(q)}</legend>
                <div className="mt-3 grid grid-cols-2 gap-4">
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
                        <span className="mt-1 block font-medium">{L(o)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
      ));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed: PronoAnswers = {};
    for (const q of pronoQuestions) {
      if (q.optional && isEmpty(answers[q.id])) continue;
      const v = parseAnswer(q, answers[q.id]);
      if (v === null) {
        const loc = lang === "pt" ? "pt-PT" : "fr-FR";
        setError(
          q.kind === "number" ? t.between(L(q), String(q.min).replace(".", ","), String(q.max), q.unit)
          : q.kind === "date" ? t.dateBetween(L(q), formatDate(q.min, loc), formatDate(q.max, loc))
          : q.kind === "choice" || q.kind === "select" ? t.pickAnswer(L(q))
          : t.fillAnswer(L(q)),
        );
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
      setError(err instanceof Error ? (/Trop rapide/.test(err.message) ? t.tooFast : err.message) : t.genericError);
      setState("form");
    }
  };

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-dvh overscroll-none items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92dvh] overscroll-contain pb-[max(2rem,env(safe-area-inset-bottom))] w-full max-w-xl animate-fade-up overflow-y-auto rounded-t-3xl border-t-4 border-gold bg-cream px-6 pt-8 shadow-2xl sm:px-10 sm:pt-10 sm:pb-10 sm:rounded-3xl sm:border-4 sm:border-gold/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label={t.close} className="absolute right-4 top-4 rounded-full p-2 text-taupe hover:bg-sand">
          <Icon name="close" className="h-5 w-5" />
        </button>

        {state === "done" ? (
          <div className="py-6 text-center">
            <Icon name="star" className="mx-auto h-12 w-12 text-gold" />
            <h2 className="mt-3 font-script text-5xl text-gold-dark">{t.pronoDone}</h2>
            <p className="mt-4 text-ink/90">{t.pronoThanks(firstName)}</p>
            <button onClick={onClose} className="mt-6 text-sm text-taupe underline underline-offset-4">{t.backToSite}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-taupe">{t.pronoKicker}</p>
              <h2 className="mt-1 font-script text-4xl text-gold-dark">{t.pronoTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-taupe">{t.pronoSecret}</p>
            </div>

            <fieldset className="rounded-2xl border border-gold/40 bg-white/60 px-5 pb-6 pt-3 sm:px-7">
              <legend className="px-3 text-xs uppercase tracking-[0.25em] text-gold-dark">{t.youBlock}</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium">{t.firstName}</span>
                <input required maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-2 block min-h-[3.25rem] w-full appearance-none rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">{t.lastName}</span>
                <input required maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-2 block min-h-[3.25rem] w-full appearance-none rounded-xl border border-gold/50 bg-white px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
              </label>
            </div>
            </fieldset>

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

            {/* Le grand pronostic (obligatoire) mis en avant, puis le reste, facultatif */}
            <fieldset className="space-y-7 rounded-2xl border-2 border-gold bg-sand/70 px-5 pb-7 pt-3 shadow-lg shadow-gold/20 sm:px-7">
              <legend className="flex items-center gap-2 px-3 font-script text-3xl normal-case tracking-normal text-gold-dark">
                <Icon name="star" className="h-5 w-5 text-gold" /> {t.mainBlock}
              </legend>
              {pronoQuestions.filter((q) => !q.optional && !(q.kind === "text" && q.multiline)).map(field)}
            </fieldset>

            <fieldset className="space-y-7 rounded-2xl border border-gold/40 bg-white/60 px-5 pb-7 pt-3 sm:px-7">
              <legend className="px-3 text-xs uppercase tracking-[0.25em] text-gold-dark">
                {t.moreBlock}
              </legend>
              <p className="-mt-3 text-sm text-taupe">{t.moreHint}</p>
              {pronoQuestions.filter((q) => q.optional && !(q.kind === "text" && q.multiline)).map(field)}
            </fieldset>

            {pronoQuestions.some((q) => q.kind === "text" && q.multiline) && (
              <fieldset className="space-y-7 rounded-2xl border border-gold/40 bg-white/60 px-5 pb-7 pt-3 sm:px-7">
                <legend className="px-3 text-xs uppercase tracking-[0.25em] text-gold-dark">{t.parentsBlock}</legend>
                {pronoQuestions.filter((q) => q.kind === "text" && q.multiline).map(field)}
              </fieldset>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              disabled={state === "sending"}
              className="w-full rounded-full bg-gold px-5 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-dark disabled:opacity-60"
            >
              {state === "sending" ? t.sending : t.pronoSubmit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
