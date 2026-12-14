import { useCallback, useEffect, useMemo, useState } from "react";
import { Dots } from "./components/Loader";
import { giftText, gifts as initialGifts, type Gift } from "./gifts";
import { dict, useLang, useT } from "./i18n";
import { config } from "./config";
import { AlreadyReserved, demoMode, listGifts, listReserved, reserve } from "./store";
import { GiftCard } from "./components/GiftCard";
import { OfferModal } from "./components/OfferModal";
import { PronoModal } from "./components/PronoModal";
import { Icon } from "./components/Icon";
import { SiteNav } from "./components/SiteNav";
import { linkTo } from "./router";

/** Minuscules sans accents, pour chercher « eveil » comme « Éveil ». */
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Tout le texte d'un cadeau, en français et en portugais. */
function searchText(g: Gift) {
  const parts = [g.merchant, g.category, dict.pt.categories[g.category] ?? ""];
  for (const l of ["fr", "pt"] as const) {
    const tx = giftText(g, l);
    parts.push(tx.title, tx.description ?? "", ...(tx.details ?? []));
  }
  return norm(parts.join(" "));
}

function daysUntil(date: string) {
  const d = new Date(date + "T00:00:00");
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

/** Cadeaux + réservations, chargés une fois pour tout le site. */
function useGifts() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [reserved, setReserved] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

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

  return { gifts, reserved, loading, loadError, refresh };
}

/** Site public : accueil (/) et liste (/liste), avec la même navigation. */
export default function App({ path }: { path: string }) {
  const t = useT();
  const data = useGifts();
  const [selected, setSelected] = useState<Gift | null>(null);
  const [prono, setProno] = useState(false);

  useEffect(() => {
    document.title = path === "/liste" ? t.listPageTitle : t.pageTitle;
  }, [t, path]);

  const submit = async (gift: Gift, d: { name: string; message: string }) => {
    try {
      await reserve({ giftId: gift.id, name: d.name, message: d.message || null });
    } catch (e) {
      if (e instanceof AlreadyReserved) {
        await data.refresh();
        throw new Error(t.alreadyTaken);
      }
      throw e;
    }
    await data.refresh();
  };

  return (
    <div className="min-h-screen overflow-x-clip pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
      {demoMode && <div className="bg-taupe/90 px-4 py-1.5 text-center text-xs text-white">{t.demo}</div>}
      <SiteNav path={path} onProno={() => setProno(true)} />

      {path === "/liste" ? <ListPage {...data} onOffer={setSelected} /> : <HomePage onProno={() => setProno(true)} />}

      {prono && <PronoModal onClose={() => setProno(false)} />}
      {selected && <OfferModal gift={selected} onClose={() => setSelected(null)} onSubmit={(d) => submit(selected, d)} />}
    </div>
  );
}

/** Accueil : l'annonce et deux portes d'entrée, la liste et le jeu des pronostics. */
function HomePage({ onProno }: { onProno: () => void }) {
  const t = useT();
  const days = config.dueDate ? daysUntil(config.dueDate) : null;
  return (
    <>
      <header className="relative isolate overflow-hidden px-6 pb-12 pt-10 text-center sm:pb-16 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_60%)]" />
        <Icon name="star" className="absolute left-[12%] top-20 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-12 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-10 left-[8%] hidden h-14 w-14 animate-float text-gold/40 sm:block [animation-delay:3s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="mx-auto h-20 w-20 animate-fade-up sm:h-28 sm:w-28" />
        <p className="mt-5 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-2 animate-fade-up whitespace-nowrap font-script text-[clamp(2.5rem,12.5vw,3.75rem)] leading-tight text-gold sm:text-8xl [animation-delay:300ms]">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-xl animate-fade-up text-lg leading-relaxed text-ink/80 [animation-delay:450ms]">{t.intro}</p>
        {days !== null && days > 0 && (
          <p className="mt-6 inline-block animate-fade-up rounded-full border border-gold/60 px-5 py-2 text-sm text-gold-dark [animation-delay:600ms]">
            {t.due(new Date(config.dueDate + "T00:00:00").toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" }), days)}
          </p>
        )}
      </header>

      <section className="mx-auto grid max-w-4xl animate-fade-up gap-5 px-5 sm:grid-cols-2 [animation-delay:600ms]">
        <a href="/liste" onClick={linkTo("/liste")} className="group flex flex-col items-center rounded-2xl border border-gold/40 bg-white/70 p-6 text-center shadow-[0_10px_30px_-18px_rgba(150,110,60,0.45)] transition hover:-translate-y-1">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold"><Icon name="gift" className="h-7 w-7" /></span>
          <h2 className="mt-3 font-script text-4xl text-gold-dark">{t.listTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/75">{t.homeListText}</p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white shadow-lg shadow-gold/30 transition group-hover:bg-gold-dark">
            {t.seeList}
          </span>
        </a>
        <button onClick={onProno} className="group flex flex-col items-center rounded-2xl border border-gold/40 bg-white/70 p-6 text-center shadow-[0_10px_30px_-18px_rgba(150,110,60,0.45)] transition hover:-translate-y-1">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold"><Icon name="star" className="h-7 w-7" /></span>
          <h2 className="mt-3 font-script text-4xl text-gold-dark">{t.pronoGame}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/75">{t.homePronoText}</p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-gold bg-white/70 px-6 py-2.5 text-sm font-medium uppercase tracking-[0.15em] text-gold-dark transition group-hover:bg-sand">
            {t.doProno}
          </span>
        </button>
      </section>

      <footer className="px-6 pb-14 pt-14 text-center">
        <div className="mx-auto mb-12 w-[90%] max-w-4xl border-b-4 border-gold" />
        <p className="font-script text-5xl text-gold-dark">{t.thanksTitle}</p>
        <p className="mx-auto mt-4 max-w-lg text-ink/75">{t.thanksText}</p>
      </footer>
    </>
  );
}

type ListProps = ReturnType<typeof useGifts> & { onOffer: (g: Gift) => void };

/** La liste : titre, « comment ça marche » repliable, catégories collées en haut, cadeaux. */
function ListPage({ gifts, reserved, loading, loadError, refresh, onOffer }: ListProps) {
  const t = useT();
  const lang = useLang();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const categories = useMemo(() => ["all", ...new Set(gifts.map((g) => g.category))], [gifts]);
  const index = useMemo(() => new Map(gifts.map((g) => [g.id, searchText(g)])), [gifts]);
  const words = norm(query).split(/\s+/).filter(Boolean);
  const shown = gifts.filter(
    (g) => (category === "all" || g.category === category) && words.every((w) => index.get(g.id)!.includes(w)),
  );
  const offered = gifts.filter((g) => reserved.has(g.id)).length;

  const pick = (c: string) => {
    setCategory(c);
    // Remonte au début de la liste si on avait défilé plus bas.
    const top = document.getElementById("cadeaux");
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-8 sm:pt-12">
      <div className="text-center">
        <h1 className="font-script text-5xl text-gold-dark sm:text-6xl">{t.listTitle}</h1>
        <p className="mt-2 text-sm uppercase tracking-[0.3em] text-taupe">{loading ? t.loading : t.offeredCount(offered, gifts.length)}</p>
        {loadError && (
          <p className="mt-2 text-sm text-red-600">
            {t.loadError}{" "}
            <button className="underline" onClick={refresh}>{t.retry}</button>
          </p>
        )}
      </div>

      <details className="group mx-auto mt-6 max-w-3xl rounded-2xl border border-gold/30 bg-white/60">
        <summary className="flex cursor-pointer list-none items-center justify-center gap-2 px-5 py-3 text-sm uppercase tracking-[0.2em] text-gold-dark [&::-webkit-details-marker]:hidden">
          {t.howTitle}
          <span className="text-lg leading-none transition group-open:rotate-45">+</span>
        </summary>
        <ol className="grid gap-4 px-5 pb-5 sm:grid-cols-3">
          {t.steps.map((s, i) => (
            <li key={s.t} className="flex gap-3 sm:flex-col sm:items-center sm:text-center">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold text-gold">
                <Icon name={["gift", "heart", "bag"][i]} className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-medium">{i + 1}. {s.t}</span>
                <span className="block text-sm leading-relaxed text-ink/75">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </details>

      <div id="cadeaux" className="sticky top-14 z-30 -mx-5 mt-6 scroll-mt-14 bg-cream/90 px-5 py-3 backdrop-blur">
        <div className="relative mx-auto mb-3 max-w-md">
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-taupe" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            enterKeyHint="search"
            className="w-full appearance-none rounded-full border border-gold/50 bg-white/80 py-2.5 pl-11 pr-10 text-base text-ink placeholder:text-taupe/80 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label={t.searchClear} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-taupe hover:bg-sand">
              <Icon name="close" className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:justify-center">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => pick(c)}
              className={`shrink-0 rounded-full border px-5 py-2 text-sm transition ${c === category ? "border-gold bg-gold text-white" : "border-gold/50 bg-white/60 text-ink hover:bg-sand"}`}
            >
              {c === "all" ? t.all : (t.categories[c] ?? c)}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-16 flex justify-center">
          <Dots />
        </div>
      )}
      {!loading && query && shown.length === 0 && (
        <p className="mt-12 text-center text-ink/75">
          {t.noResults(query.trim())}{" "}
          <button className="text-gold-dark underline underline-offset-4" onClick={() => { setQuery(""); setCategory("all"); }}>{t.showAll}</button>
        </p>
      )}
      <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <GiftCard key={g.id} gift={g} lang={lang} reserved={reserved.has(g.id)} onOffer={onOffer} />
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-taupe">{t.pricesNote}</p>
      <p className="mt-10 text-center font-script text-4xl text-gold-dark">{t.thanksTitle}</p>
    </main>
  );
}
