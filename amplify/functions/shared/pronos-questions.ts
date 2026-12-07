/**
 * Questions du quiz de pronostics, partagées entre le site et le serveur.
 * Pour ajouter un pronostic : ajouter une entrée ici, pousser, c'est tout.
 * - kind "choice" : boutons à choisir
 * - kind "number" : nombre entre min et max (virgule acceptée), avec une unité
 * - kind "text"   : texte libre court (ex. prénom)
 * - kind "date"   : date AAAA-MM-JJ entre min et max
 * - kind "time"   : heure HH:MM
 */
type Base = { id: string; label: string; labelPt?: string; short?: string };
export type PronoQuestion =
  | (Base & { kind: "choice"; options: { value: string; label: string; labelPt?: string; emoji?: string }[] })
  | (Base & { kind: "number"; unit: string; min: number; max: number; step: number; placeholder: string })
  | (Base & { kind: "text"; maxLength: number; placeholder?: string; placeholderPt?: string })
  | (Base & { kind: "date"; min: string; max: string })
  | (Base & { kind: "time" });

export type PronoAnswers = Record<string, string | number>;

export const pronoQuestions: PronoQuestion[] = [
  {
    kind: "choice",
    id: "sexe",
    label: "Fille ou garçon ?",
    labelPt: "Menina ou menino?",
    short: "Sexe",
    options: [
      { value: "fille", label: "Une fille", labelPt: "Uma menina", emoji: "🎀" },
      { value: "garcon", label: "Un garçon", labelPt: "Um menino", emoji: "🧸" },
    ],
  },
  { kind: "text", id: "prenom", label: "Son prénom", labelPt: "O nome do bebé", short: "Prénom", maxLength: 40, placeholder: "Le prénom du bébé", placeholderPt: "O nome do bebé" },
  { kind: "date", id: "date", label: "Sa date de naissance", labelPt: "A data de nascimento", short: "Date", min: "2027-03-15", max: "2027-07-15" },
  { kind: "time", id: "heure", label: "Son heure de naissance", labelPt: "A hora de nascimento", short: "Heure" },
  { kind: "number", id: "poids", label: "Son poids à la naissance", labelPt: "O peso à nascença", short: "Poids", unit: "kg", min: 1.5, max: 6, step: 0.01, placeholder: "3,4" },
  { kind: "number", id: "taille", label: "Sa taille à la naissance", labelPt: "O comprimento à nascença", short: "Taille", unit: "cm", min: 40, max: 60, step: 0.5, placeholder: "50" },
];

/** Valide et normalise une réponse ; renvoie null si invalide. */
export function parseAnswer(q: PronoQuestion, v: unknown): string | number | null {
  switch (q.kind) {
    case "choice":
      return typeof v === "string" && q.options.some((o) => o.value === v) ? v : null;
    case "text": {
      const s = typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, q.maxLength) : "";
      return s || null;
    }
    case "date": {
      const s = typeof v === "string" ? v.trim() : "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) return null;
      return s >= q.min && s <= q.max ? s : null;
    }
    case "time": {
      const m = typeof v === "string" ? /^(\d{1,2})[:hH](\d{2})$/.exec(v.trim()) : null;
      if (!m || +m[1] > 23 || +m[2] > 59) return null;
      return `${m[1].padStart(2, "0")}:${m[2]}`;
    }
    case "number": {
      const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", ".").trim());
      if (!Number.isFinite(n) || n < q.min || n > q.max) return null;
      return Number((Math.round(n / q.step) * q.step).toFixed(2));
    }
  }
}

export const formatDate = (s: string, locale = "fr-FR") =>
  new Date(`${s}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatAnswer = (q: PronoQuestion, v: unknown): string => {
  if (v === undefined || v === null || v === "") return "–";
  switch (q.kind) {
    case "choice": {
      const o = q.options.find((x) => x.value === v);
      return o ? `${o.emoji ?? ""} ${o.label}`.trim() : String(v);
    }
    case "text":
      return String(v);
    case "date":
      return formatDate(String(v));
    case "time":
      return String(v).replace(":", " h ");
    case "number":
      return `${Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${q.unit}`;
  }
};
