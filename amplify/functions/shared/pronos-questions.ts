/**
 * Questions du quiz de pronostics, partagées entre le site et le serveur.
 * Pour ajouter un pronostic : ajouter une entrée ici, pousser, c'est tout.
 * - kind "choice" : boutons à choisir
 * - kind "number" : nombre entre min et max (virgule acceptée), avec une unité
 */
export type PronoQuestion =
  | { kind: "choice"; id: string; label: string; labelPt?: string; short?: string; options: { value: string; label: string; labelPt?: string; emoji?: string }[] }
  | { kind: "number"; id: string; label: string; labelPt?: string; short?: string; unit: string; min: number; max: number; step: number; placeholder: string };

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
  { kind: "number", id: "poids", label: "Son poids à la naissance", labelPt: "O peso à nascença", short: "Poids", unit: "kg", min: 1.5, max: 6, step: 0.01, placeholder: "3,4" },
  { kind: "number", id: "taille", label: "Sa taille à la naissance", labelPt: "O comprimento à nascença", short: "Taille", unit: "cm", min: 40, max: 60, step: 0.5, placeholder: "50" },
];

/** Valide et normalise une réponse ; renvoie null si invalide. */
export function parseAnswer(q: PronoQuestion, v: unknown): string | number | null {
  if (q.kind === "choice") return typeof v === "string" && q.options.some((o) => o.value === v) ? v : null;
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", ".").trim());
  if (!Number.isFinite(n) || n < q.min || n > q.max) return null;
  return Number((Math.round(n / q.step) * q.step).toFixed(2));
}

export const formatAnswer = (q: PronoQuestion, v: unknown): string => {
  if (v === undefined || v === null || v === "") return "–";
  if (q.kind === "choice") {
    const o = q.options.find((x) => x.value === v);
    return o ? `${o.emoji ?? ""} ${o.label}`.trim() : String(v);
  }
  return `${Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${q.unit}`;
};
