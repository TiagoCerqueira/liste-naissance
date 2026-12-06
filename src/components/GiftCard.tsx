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
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-gold/40 bg-white/70 shadow-[0_10px_30px_-18px_rgba(150,110,60,0.45)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(150,110,60,0.55)] ${
        reserved ? "opacity-70" : ""
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {imgOk ? (
          <img
            src={gift.image}
            alt={tx.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgOk(false)}
            className="h-full w-full object-contain p-4 mix-blend-multiply transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#fff_0%,#f6ecd9_70%)]">
            <Icon name={gift.icon} className="h-24 w-24 text-gold" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-taupe">
          {t.categories[gift.category] ?? gift.category}
        </span>
        {reserved && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream/60 backdrop-blur-[1px]">
            <span className="flex items-center gap-2 rounded-full border border-gold bg-white px-5 py-2 font-script text-2xl text-gold-dark">
              <Icon name="heart" className="h-5 w-5" /> {t.alreadyOffered}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-xl font-medium text-ink">{tx.title}</h3>
          {tx.description && <p className="mt-1 text-sm leading-relaxed text-taupe">{tx.description}</p>}
        </div>

        {tx.details && (
          <ul className="space-y-1 text-sm text-ink/80">
            {tx.details.map((d) => (
              <li key={d} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                {d}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-medium text-gold-dark">{euros(gift.price, t.locale)}</span>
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
            className="w-full rounded-full border border-gold bg-gold px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:border-taupe/40 disabled:bg-transparent disabled:text-taupe"
          >
            {reserved ? t.reserved : t.iOffer}
          </button>
        </div>
      </div>
    </article>
  );
}
