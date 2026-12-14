/**
 * Questions du quiz de pronostics, partagées entre le site et le serveur.
 * Pour ajouter un pronostic : ajouter une entrée ici, pousser, c'est tout.
 * - kind "choice" : boutons à choisir
 * - kind "number" : nombre entre min et max (virgule acceptée), avec une unité
 * - kind "text"   : texte libre court (ex. prénom)
 * - kind "date"   : date AAAA-MM-JJ entre min et max
 * - kind "time"   : heure HH:MM
 * - kind "select" : menu déroulant
 * optional : réponse facultative ; multiline : grand champ de texte (affiché à part)
 * groupBy : (texte) dans l'espace parents, regroupe les réponses selon une question à choix (ex. prénoms par fille / garçon)
 */
type Base = { id: string; label: string; labelPt?: string; short?: string; optional?: boolean };
type Option = { value: string; label: string; labelPt?: string; emoji?: string };
export type PronoQuestion =
  | (Base & { kind: "choice"; options: Option[] })
  | (Base & { kind: "select"; options: Option[] })
  | (Base & { kind: "number"; unit: string; min: number; max: number; step: number; placeholder: string })
  | (Base & { kind: "text"; maxLength: number; multiline?: boolean; placeholder?: string; placeholderPt?: string; groupBy?: string })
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
  { kind: "text", id: "prenom", optional: true, label: "Son prénom", labelPt: "O nome do bebé", short: "Prénom", groupBy: "sexe", maxLength: 40, placeholder: "Le prénom du bébé", placeholderPt: "O nome do bebé" },
  { kind: "date", id: "date", optional: true, label: "Sa date de naissance", labelPt: "A data de nascimento", short: "Date", min: "2027-03-15", max: "2027-07-15" },
  { kind: "time", id: "heure", optional: true, label: "Son heure de naissance", labelPt: "A hora de nascimento", short: "Heure" },
  { kind: "number", id: "poids", optional: true, label: "Son poids à la naissance", labelPt: "O peso à nascença", short: "Poids", unit: "kg", min: 1.5, max: 6, step: 0.01, placeholder: "3,4" },
  { kind: "number", id: "taille", optional: true, label: "Sa taille à la naissance", labelPt: "O comprimento à nascença", short: "Taille", unit: "cm", min: 40, max: 60, step: 0.5, placeholder: "50" },
  {
    kind: "select",
    id: "yeux",
    optional: true,
    label: "La couleur de ses yeux",
    labelPt: "A cor dos olhos",
    short: "Yeux",
    options: [
      { value: "bleus", label: "Bleus", labelPt: "Azuis" },
      { value: "verts", label: "Verts", labelPt: "Verdes" },
      { value: "noisette", label: "Noisette", labelPt: "Cor de avelã" },
      { value: "marron", label: "Marron", labelPt: "Castanhos" },
      { value: "gris", label: "Gris", labelPt: "Cinzentos" },
    ],
  },
  {
    kind: "select",
    id: "cheveux",
    optional: true,
    label: "La couleur de ses cheveux",
    labelPt: "A cor do cabelo",
    short: "Cheveux",
    options: [
      { value: "blonds", label: "Blonds", labelPt: "Louro" },
      { value: "chatains", label: "Châtains", labelPt: "Castanho claro" },
      { value: "bruns", label: "Bruns", labelPt: "Castanho escuro" },
      { value: "noirs", label: "Noirs", labelPt: "Preto" },
      { value: "roux", label: "Roux", labelPt: "Ruivo" },
      { value: "aucun", label: "Pas un seul cheveu !", labelPt: "Nem um cabelo!" },
    ],
  },
  {
    kind: "text",
    id: "message",
    label: "Un petit mot pour les parents",
    labelPt: "Uma palavrinha para os pais",
    short: "Petit mot",
    optional: true,
    multiline: true,
    maxLength: 1000,
    placeholder: "Une pensée, un conseil, un encouragement…",
    placeholderPt: "Um pensamento, um conselho, um incentivo…",
  },
];

/** Valide et normalise une réponse ; renvoie null si invalide. */
export function parseAnswer(q: PronoQuestion, v: unknown): string | number | null {
  switch (q.kind) {
    case "choice":
    case "select":
      return typeof v === "string" && q.options.some((o) => o.value === v) ? v : null;
    case "text": {
      const raw = typeof v === "string" ? v.trim() : "";
      const s = (q.multiline ? raw.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : raw.replace(/\s+/g, " ")).slice(0, q.maxLength);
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

/** Réponse vide autorisée pour une question facultative. */
export const isEmpty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && !v.trim());

export const formatDate = (s: string, locale = "fr-FR") =>
  new Date(`${s}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatAnswer = (q: PronoQuestion, v: unknown): string => {
  if (v === undefined || v === null || v === "") return "–";
  switch (q.kind) {
    case "choice":
    case "select": {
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
