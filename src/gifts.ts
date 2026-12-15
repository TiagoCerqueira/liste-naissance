export type Gift = {
  id: string;
  /** Ordre d'affichage (géré par la base) */
  order?: number;
  category: string;
  title: string;
  description?: string;
  details?: string[];
  price: number;
  merchant: string;
  url: string;
  extraLinks?: { label: string; labelPt?: string; url: string }[];
  image?: string;
  icon: string;
  note?: string;
  /** Traduction portugaise (titre, description, détails) */
  pt?: { title: string; description?: string; details?: string[] };
};

/** Texte d'un cadeau dans la langue choisie. */
export const giftText = (g: Gift, lang: "fr" | "pt") => ({
  title: (lang === "pt" && g.pt?.title) || g.title,
  description: (lang === "pt" && g.pt?.description) || g.description,
  details: (lang === "pt" && g.pt?.details) || g.details,
});
