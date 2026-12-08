import { useCallback, useEffect, useMemo, useState } from "react";
import { Dots } from "./components/Loader";
import { gifts as initialGifts, type Gift } from "./gifts";
import { useLang, useT } from "./i18n";
import { LangSwitch } from "./components/LangSwitch";
import { config } from "./config";
import { AlreadyReserved, demoMode, listGifts, listReserved, reserve } from "./store";
import { GiftCard } from "./components/GiftCard";
import { OfferModal } from "./components/OfferModal";
import { PronoModal } from "./components/PronoModal";
import { Icon } from "./components/Icon";

const GoldBorder = () => <div className="mx-auto my-14 w-[90%] max-w-5xl border-b-4 border-gold" />;

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

function daysUntil(date: string) {
  const d = new Date(date + "T00:00:00");
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

export default function App() {
  const hash = useHash();
  const t = useT();
  const lang = useLang();
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [reserved, setReserved] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<Gift | null>(null);
  const [category, setCategory] = useState("all");
  const [prono, setProno] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [g, r] = await Promise.all([listGifts().catch(() => initialGifts), listReserved()]);
      setGifts(g);
      setReserved(new Set(r));
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    document.title = t.listPageTitle;
  }, [t]);

  const categories = useMemo(() => ["all", ...new Set(gifts.map((g) => g.category))], [gifts]);
  const shown = category === "all" ? gifts : gifts.filter((g) => g.category === category);
  const offered = gifts.filter((g) => reserved.has(g.id)).length;

  const submit = async (gift: Gift, data: { name: string; message: string }) => {
    try {
      await reserve({ giftId: gift.id, name: data.name, message: data.message || null });
    } catch (e) {
      if (e instanceof AlreadyReserved) {
        await refresh();
        throw new Error(t.alreadyTaken);
      }
      throw e;
    }
    await refresh();
  };

  const days = config.dueDate ? daysUntil(config.dueDate) : null;

  return (
    <div className="min-h-screen overflow-x-hidden">
      <LangSwitch />
      {demoMode && <div className="bg-taupe/90 px-4 py-1.5 text-center text-xs text-white">{t.demo}</div>}

      {/* En-tête */}
      <header className="relative isolate overflow-hidden px-6 pb-16 pt-14 text-center sm:pt-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_60%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-16 left-[8%] h-14 w-14 animate-float text-gold/40 [animation-delay:3s]" />
        <Icon name="star" className="absolute bottom-24 right-[10%] h-4 w-4 animate-float text-gold/60 [animation-delay:.8s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="mx-auto h-24 w-24 animate-fade-up sm:h-28 sm:w-28" />
        <p className="mt-6 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-2 animate-fade-up whitespace-nowrap font-script text-[clamp(2.5rem,12.5vw,3.75rem)] leading-tight text-gold sm:text-8xl [animation-delay:300ms]">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-ink/80 [animation-delay:450ms]">
          {t.intro}
        </p>
        {days !== null && days > 0 && (
          <p className="mt-6 inline-block animate-fade-up rounded-full border border-gold/60 px-5 py-2 text-sm text-gold-dark [animation-delay:600ms]">
            {t.due(new Date(config.dueDate + "T00:00:00").toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" }), days)}
          </p>
        )}
        <div className="mt-10 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row [animation-delay:700ms]">
          <a href="#liste" className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-medium uppercase tracking-[0.25em] text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark">
            <Icon name="gift" className="h-5 w-5" /> {t.seeList}
          </a>
          <button
            onClick={() => setProno(true)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-gold bg-white/70 px-6 py-3 text-sm font-medium uppercase tracking-[0.15em] sm:px-8 sm:tracking-[0.25em] text-gold-dark transition hover:bg-sand sm:ml-3 sm:mt-0"
          >
            <Icon name="star" className="h-5 w-5" /> {t.doProno}
          </button>
        </div>
      </header>

      <div className="mx-auto w-[90%] max-w-5xl border-b-4 border-gold" />

      {/* Comment ça marche */}
      <section className="mx-auto mt-14 max-w-5xl px-6">
        <h2 className="text-center font-script text-4xl text-gold-dark sm:text-5xl">{t.howTitle}</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {t.steps.map((st, i) => ({ ...st, icon: ["gift", "heart", "bag"][i] })).map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-gold/30 bg-white/60 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">
                <Icon name={s.icon} className="h-7 w-7" />
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.3em] text-taupe">{t.step} {i + 1}</p>
              <h3 className="mt-1 text-xl font-medium">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <GoldBorder />

      {/* Liste */}
      <main id="liste" className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-10">
        <div className="text-center">
          <h2 className="font-script text-5xl text-gold-dark sm:text-6xl">{t.listTitle}</h2>
          <p className="mt-3 text-sm uppercase tracking-[0.3em] text-taupe">
            {loading ? t.loading : t.offeredCount(offered, gifts.length)}
          </p>
          {loadError && (
            <p className="mt-2 text-sm text-red-600">
              {t.loadError}{" "}
              <button className="underline" onClick={refresh}>{t.retry}</button>
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-5 py-2 text-sm transition ${c === category ? "border-gold bg-gold text-white" : "border-gold/50 text-ink hover:bg-sand"}`}
            >
              {c === "all" ? t.all : (t.categories[c] ?? c)}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-16 flex justify-center">
            <Dots />
          </div>
        )}
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((g) => (
            <GiftCard key={g.id} gift={g} lang={lang} reserved={reserved.has(g.id)} onOffer={setSelected} />
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-taupe">{t.pricesNote}</p>
      </main>

      <GoldBorder />

      <footer className="px-6 pb-16 text-center">
        <p className="font-script text-5xl text-gold-dark">{t.thanksTitle}</p>
        <p className="mx-auto mt-4 max-w-lg text-ink/75">
          {t.thanksText}
        </p>
        <img src="/logo-dore.svg" alt="" className="mx-auto mt-8 h-14 w-14 opacity-80" />
        <p className="mt-2 text-xs uppercase tracking-[0.4em] text-taupe">{config.parents}</p>
      </footer>

      {prono && <PronoModal onClose={() => setProno(false)} />}

      {selected && (
        <OfferModal
          gift={selected}
          onClose={() => setSelected(null)}
          onSubmit={(d) => submit(selected, d)}
        />
      )}
    </div>
  );
}

