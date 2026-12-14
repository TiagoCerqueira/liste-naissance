import { useState } from "react";
import type { Gift } from "../gifts";
import { euros } from "../format";
import { giftText } from "../gifts";
import { dict, type Lang } from "../i18n";
import { Icon } from "./Icon";

type Props = {
  gift: Gift;
  reserved: boolean;
  lang: Lang;
  onOffer: (gift: Gift) => void;
};

export function GiftCard({ gift, reserved, lang, onOffer }: Props) {
  const t = dict[lang];
  const tx = giftText(gift, lang);
  const [imgOk, setImgOk] = useState(Boolean(gift.image));

  return (
    <article
      className={`group relative flex flex-row overflow-hidden sm:flex-col rounded-2xl border border-gold/40 bg-white/70 shadow-[0_10px_30px_-18px_rgba(150,110,60,0.45)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(150,110,60,0.55)] ${
        reserved ? "opacity-70" : ""
      }`}
    >
      <div className="relative w-28 shrink-0 overflow-hidden bg-sand sm:aspect-[4/3] sm:w-auto">
        {imgOk ? (
          <img
            src={gift.image}
            alt={tx.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgOk(false)}
            className="h-full max-h-40 w-full object-contain p-2 mix-blend-multiply sm:max-h-none sm:p-4 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#fff_0%,#f6ecd9_70%)]">
            <Icon name={gift.icon} className="h-12 w-12 text-gold sm:h-24 sm:w-24" />
          </div>
        )}
        <span className="absolute left-3 top-3 hidden rounded-full sm:inline bg-cream/90 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-taupe">
          {t.categories[gift.category] ?? gift.category}
        </span>
        {reserved && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream/60 backdrop-blur-[1px]">
            <span className="flex items-center gap-2 rounded-full border border-gold bg-white px-3 py-1 font-script text-lg text-gold-dark sm:px-5 sm:py-2 sm:text-2xl">
              <Icon name="heart" className="hidden h-5 w-5 sm:block" /> {t.alreadyOffered}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:gap-3 sm:p-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-taupe sm:hidden">{t.categories[gift.category] ?? gift.category}</p>
          <h3 className="text-lg font-medium leading-snug text-ink sm:text-xl">{tx.title}</h3>
          {tx.description && <p className="mt-1 text-sm leading-relaxed text-taupe">{tx.description}</p>}
        </div>

        {tx.details && (
          <ul className="space-y-0.5 text-xs text-ink/80 sm:space-y-1 sm:text-sm">
            {tx.details.map((d) => (
              <li key={d} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                {d}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto space-y-2 pt-1 sm:space-y-3 sm:pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-xl font-medium text-gold-dark sm:text-2xl">{euros(gift.price, t.locale)}</span>
            <a
              href={gift.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-taupe underline decoration-gold/60 underline-offset-4 hover:text-gold-dark"
            >
              {t.seeAt(gift.merchant)}
            </a>
          </div>
          {gift.extraLinks?.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-taupe underline decoration-gold/60 underline-offset-4">
              {(lang === "pt" && l.labelPt) || l.label}
            </a>
          ))}


          <button
            disabled={reserved}
            onClick={() => onOffer(gift)}
            className="w-full rounded-full border border-gold bg-gold px-4 py-2.5 text-xs font-medium uppercase tracking-[0.2em] sm:px-5 sm:py-3 sm:text-sm text-white transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:border-taupe/40 disabled:bg-transparent disabled:text-taupe"
          >
            {reserved ? t.reserved : t.iOffer}
          </button>
        </div>
      </div>
    </article>
  );
}
