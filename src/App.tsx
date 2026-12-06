import { useCallback, useEffect, useMemo, useState } from "react";
import { gifts, type Gift } from "./gifts";
import { config } from "./config";
import { addOffrande, demoMode, listOffrandes, type Offrande } from "./store";
import { GiftCard } from "./components/GiftCard";
import { OfferModal } from "./components/OfferModal";
import { Icon } from "./components/Icon";
import { Admin } from "./components/Admin";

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
  const [offrandes, setOffrandes] = useState<Offrande[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<Gift | null>(null);
  const [category, setCategory] = useState("Tout");

  const refresh = useCallback(async () => {
    try {
      setOffrandes(await listOffrandes());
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

  const stats = useMemo(() => {
    const m = new Map<string, { reservedBy?: string; collected: number; contributors: number }>();
    for (const o of offrandes) {
      const s = m.get(o.giftId) ?? { collected: 0, contributors: 0 };
      if (o.kind === "reservation") s.reservedBy ??= o.name;
      else {
        s.collected += o.amount ?? 0;
        s.contributors += 1;
      }
      m.set(o.giftId, s);
    }
    return m;
  }, [offrandes]);

  const categories = useMemo(() => ["Tout", ...new Set(gifts.map((g) => g.category))], []);
  const shown = category === "Tout" ? gifts : gifts.filter((g) => g.category === category);
  const offered = gifts.filter((g) => {
    const s = stats.get(g.id);
    return g.shared ? (s?.collected ?? 0) >= g.price : Boolean(s?.reservedBy);
  }).length;

  const submit = async (gift: Gift, data: { name: string; message: string; amount?: number }) => {
    const fresh = await listOffrandes();
    if (!gift.shared && fresh.some((o) => o.giftId === gift.id && o.kind === "reservation")) {
      setOffrandes(fresh);
      throw new Error("Oups, quelqu'un vient de le réserver juste avant vous ! Choisissez un autre cadeau.");
    }
    await addOffrande({
      giftId: gift.id,
      kind: gift.shared ? "participation" : "reservation",
      name: data.name,
      message: data.message || null,
      amount: data.amount ?? null,
    });
    await refresh();
  };

  if (hash === "#admin") return <Admin offrandes={offrandes} loading={loading} onRefresh={refresh} />;

  const days = config.dueDate ? daysUntil(config.dueDate) : null;

  return (
    <div className="min-h-screen overflow-x-hidden">
      {demoMode && (
        <div className="bg-taupe/90 px-4 py-1.5 text-center text-xs text-white">Mode démo : les réservations restent dans ce navigateur.</div>
      )}

      {/* En-tête */}
      <header className="relative isolate overflow-hidden px-6 pb-16 pt-14 text-center sm:pt-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#f6ecd9_0%,#fefaf2_60%)]" />
        <Icon name="star" className="absolute left-[12%] top-24 h-6 w-6 animate-float text-gold/60" />
        <Icon name="moon" className="absolute right-[14%] top-16 h-10 w-10 animate-float text-gold/70 [animation-delay:1.5s]" />
        <Icon name="cloud" className="absolute bottom-16 left-[8%] h-14 w-14 animate-float text-gold/40 [animation-delay:3s]" />
        <Icon name="star" className="absolute bottom-24 right-[10%] h-4 w-4 animate-float text-gold/60 [animation-delay:.8s]" />

        <img src="/logo-dore.svg" alt="Sophie & Tiago" className="mx-auto h-24 w-24 animate-fade-up sm:h-28 sm:w-28" />
        <p className="mt-6 animate-fade-up text-xs uppercase tracking-[0.45em] text-taupe [animation-delay:150ms]">{config.parents}</p>
        <h1 className="mt-2 animate-fade-up whitespace-nowrap font-script text-6xl leading-tight text-gold sm:text-8xl [animation-delay:300ms]">Bébé arrive&nbsp;!</h1>
        <p className="mx-auto mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-ink/80 [animation-delay:450ms]">
          Notre famille s'agrandit et nous avons hâte de vous présenter notre petit trésor. Si vous souhaitez nous gâter, voici
          quelques idées qui nous feraient très plaisir.
        </p>
        {days !== null && days > 0 && (
          <p className="mt-6 inline-block animate-fade-up rounded-full border border-gold/60 px-5 py-2 text-sm text-gold-dark [animation-delay:600ms]">
            Arrivée prévue dans {days} jour{days > 1 ? "s" : ""}
          </p>
        )}
        <div className="mt-10 animate-fade-up [animation-delay:700ms]">
          <a href="#liste" className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-medium uppercase tracking-[0.25em] text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark">
            <Icon name="gift" className="h-5 w-5" /> Voir la liste
          </a>
        </div>
      </header>

      <div className="mx-auto w-[90%] max-w-5xl border-b-4 border-gold" />

      {/* Comment ça marche */}
      <section className="mx-auto mt-14 max-w-5xl px-6">
        <h2 className="text-center font-script text-4xl text-gold-dark sm:text-5xl">Comment ça marche ?</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            { icon: "gift", t: "Choisissez", d: "Parcourez la liste et choisissez le cadeau qui vous fait envie." },
            { icon: "heart", t: "Réservez", d: "Indiquez votre nom : le cadeau est marqué comme offert pour éviter les doublons." },
            { icon: "bag", t: "Offrez", d: "Commandez-le chez le marchand. Pour les gros cadeaux, participez du montant de votre choix." },
          ].map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-gold/30 bg-white/60 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">
                <Icon name={s.icon} className="h-7 w-7" />
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.3em] text-taupe">Étape {i + 1}</p>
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
          <h2 className="font-script text-5xl text-gold-dark sm:text-6xl">Notre liste</h2>
          <p className="mt-3 text-sm uppercase tracking-[0.3em] text-taupe">
            {loading ? "Chargement…" : `${offered} cadeau${offered > 1 ? "x" : ""} offert${offered > 1 ? "s" : ""} sur ${gifts.length}`}
          </p>
          {loadError && (
            <p className="mt-2 text-sm text-red-600">
              Impossible de charger les réservations.{" "}
              <button className="underline" onClick={refresh}>Réessayer</button>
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
              {c}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((g) => {
            const s = stats.get(g.id);
            return (
              <GiftCard
                key={g.id}
                gift={g}
                reservedBy={s?.reservedBy}
                collected={s?.collected ?? 0}
                contributors={s?.contributors ?? 0}
                onOffer={setSelected}
              />
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-taupe">Prix indicatifs, relevés chez les marchands en décembre 2026.</p>
      </main>

      <GoldBorder />

      <footer className="px-6 pb-16 text-center">
        <p className="font-script text-5xl text-gold-dark">Merci du fond du cœur</p>
        <p className="mx-auto mt-4 max-w-lg text-ink/75">
          Votre présence et votre affection sont déjà le plus beau des cadeaux. Une question ? Écrivez-nous directement.
        </p>
        <img src="/logo-dore.svg" alt="" className="mx-auto mt-8 h-14 w-14 opacity-80" />
        <p className="mt-2 text-xs uppercase tracking-[0.4em] text-taupe">{config.parents}</p>
      </footer>

      {selected && (
        <OfferModal
          gift={selected}
          remaining={Math.max(0, selected.price - (stats.get(selected.id)?.collected ?? 0))}
          onClose={() => setSelected(null)}
          onSubmit={(d) => submit(selected, d)}
        />
      )}
    </div>
  );
}

