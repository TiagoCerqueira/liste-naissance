import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";
import type { Gift } from "./gifts";
import outputs from "../amplify_outputs.json";

export type Offrande = {
  giftId: string;
  name: string;
  message?: string | null;
  createdAt?: string | null;
};

// amplify_outputs.json est généré par Amplify au déploiement (ou par `npx ampx sandbox` en local).
Amplify.configure(outputs);
const client = generateClient<Schema>();

export class AlreadyReserved extends Error {}

/** API publique : identifiants des cadeaux déjà réservés (sans les noms). */
export async function listReserved(): Promise<string[]> {
  const res = await client.queries.reservedGifts();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return (res.data ?? []).filter((x): x is string => Boolean(x));
}

/** API publique : réserver un cadeau. Refusé par le serveur si le cadeau est déjà pris. */
export async function reserve(o: { giftId: string; name: string; message: string | null }): Promise<void> {
  const res = await client.models.Reservation.create(o, { selectionSet: ["giftId"] });
  if (res.errors?.length) {
    const msg = res.errors.map((e) => `${e.errorType ?? ""} ${e.message}`).join(" ");
    if (/Conditional|already exists/i.test(msg)) throw new AlreadyReserved();
    throw new Error(res.errors[0].message);
  }
}

/** API admin : toutes les réservations avec noms et petits mots, si le code est bon. */
export async function adminList(code: string): Promise<Offrande[]> {
  const res = await client.queries.adminList({ code });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return (res.data ?? []).filter((x): x is NonNullable<typeof x> => Boolean(x));
}

/** API admin : annuler la réservation d'un cadeau, si le code est bon. */
export async function adminCancel(code: string, giftId: string): Promise<void> {
  const res = await client.mutations.adminCancel({ code, giftId });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
}

// ---------- Pronostics ----------

import type { PronoAnswers } from "../amplify/functions/shared/pronos-questions";

export type Prono = {
  id: string;
  firstName: string;
  lastName: string;
  answers: PronoAnswers;
  createdAt: string;
};

/** API publique : envoyer un pronostic (contrôles anti-robot côté serveur). */
export async function submitProno(p: {
  firstName: string;
  lastName: string;
  answers: PronoAnswers;
  website: string;
  elapsedMs: number;
}): Promise<void> {
  const res = await client.mutations.submitProno({ ...p, answers: JSON.stringify(p.answers) });
  if (res.errors?.length) throw new Error(res.errors[0].message);
}

/** API admin : liste des pronostics, et suppression d'un pronostic si deleteId est donné. */
export async function adminPronos(code: string, deleteId?: string): Promise<Prono[]> {
  const res = await client.mutations.adminPronos({ code, deleteId: deleteId ?? null });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return JSON.parse(res.data ?? "[]");
}

// ---------- Cadeaux (gérés depuis l'espace parents) ----------

/** API publique : la liste des cadeaux (table Cadeaux, gérée depuis l'espace parents). */
export async function listGifts(): Promise<Gift[]> {
  const res = await client.queries.listGifts();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return JSON.parse(res.data ?? "[]") as Gift[];
}

export type ProductInfo = { title?: string; description?: string; image?: string; price?: number; merchant?: string; url: string };

/** Textes d'un cadeau (français envoyé, portugais reçu). */
export type GiftText = { title: string; description?: string; details?: string[] };

/** API admin des cadeaux : list, upsert, delete, fetch (infos produit), translate (FR → PT), translate-missing. */
export async function adminGifts(code: string, action: "list" | "upsert" | "delete" | "translate-missing", payload?: unknown): Promise<Gift[]>;
export async function adminGifts(code: string, action: "fetch", payload: string): Promise<ProductInfo>;
export async function adminGifts(code: string, action: "translate", payload: GiftText): Promise<GiftText>;
export async function adminGifts(code: string, action: string, payload?: unknown): Promise<Gift[] | ProductInfo | GiftText> {
  const res = await client.mutations.adminGifts({
    code,
    action,
    payload: payload === undefined ? null : typeof payload === "string" ? payload : JSON.stringify(payload),
  });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return JSON.parse(res.data ?? "null");
}

// ---------- Réglages du site (modifiables depuis l'espace parents) ----------

export type SiteSettings = { enConstruction: boolean };
const DEFAULT_SETTINGS: SiteSettings = { enConstruction: true };

/** API publique : réglages du site. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const res = await client.queries.siteSettings();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return { ...DEFAULT_SETTINGS, ...JSON.parse(res.data ?? "{}") };
}

/** API admin : lit (sans patch) ou modifie les réglages du site. */
export async function adminSettings(code: string, patch?: Partial<SiteSettings>): Promise<SiteSettings> {
  const res = await client.mutations.adminSettings({ code, payload: patch ? JSON.stringify(patch) : null });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return { ...DEFAULT_SETTINGS, ...JSON.parse(res.data ?? "{}") };
}
