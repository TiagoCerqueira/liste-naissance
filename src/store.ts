import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";
import { gifts as initialGifts, type Gift } from "./gifts";

export type Offrande = {
  giftId: string;
  name: string;
  message?: string | null;
  createdAt?: string | null;
};

// amplify_outputs.json est généré par Amplify au déploiement.
// Sans lui (en local), le site fonctionne en mode démo avec le stockage du navigateur.
const outputs = Object.values(
  import.meta.glob("../amplify_outputs.json", { eager: true, import: "default" }),
)[0] as Record<string, unknown> | undefined;

export const demoMode = !outputs;

let client: ReturnType<typeof generateClient<Schema>> | null = null;
if (outputs) {
  Amplify.configure(outputs);
  client = generateClient<Schema>();
}

const LS_KEY = "liste-naissance-demo";
const readLocal = (): Offrande[] => JSON.parse(localStorage.getItem(LS_KEY) || "[]");

export class AlreadyReserved extends Error {}

/** API publique : identifiants des cadeaux déjà réservés (sans les noms). */
export async function listReserved(): Promise<string[]> {
  if (!client) return readLocal().map((o) => o.giftId);
  const res = await client.queries.reservedGifts();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return (res.data ?? []).filter((x): x is string => Boolean(x));
}

/** API publique : réserver un cadeau. Refusé par le serveur si le cadeau est déjà pris. */
export async function reserve(o: { giftId: string; name: string; message: string | null }): Promise<void> {
  if (!client) {
    const list = readLocal();
    if (list.some((x) => x.giftId === o.giftId)) throw new AlreadyReserved();
    list.push({ ...o, createdAt: new Date().toISOString() });
    localStorage.setItem(LS_KEY, JSON.stringify(list));
    return;
  }
  const res = await client.models.Reservation.create(o, { selectionSet: ["giftId"] });
  if (res.errors?.length) {
    const msg = res.errors.map((e) => `${e.errorType ?? ""} ${e.message}`).join(" ");
    if (/Conditional|already exists/i.test(msg)) throw new AlreadyReserved();
    throw new Error(res.errors[0].message);
  }
}

/** API admin : toutes les réservations avec noms et petits mots, si le code est bon. */
export async function adminList(code: string): Promise<Offrande[]> {
  if (!client) return readLocal(); // mode démo local : pas de vérification
  const res = await client.queries.adminList({ code });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return (res.data ?? []).filter((x): x is NonNullable<typeof x> => Boolean(x));
}

/** API admin : annuler la réservation d'un cadeau, si le code est bon. */
export async function adminCancel(code: string, giftId: string): Promise<void> {
  if (!client) {
    localStorage.setItem(LS_KEY, JSON.stringify(readLocal().filter((o) => o.giftId !== giftId)));
    return;
  }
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

const LS_PRONOS = "liste-naissance-demo-pronos";
const readPronos = (): Prono[] => JSON.parse(localStorage.getItem(LS_PRONOS) || "[]");

/** API publique : envoyer un pronostic (contrôles anti-robot côté serveur). */
export async function submitProno(p: {
  firstName: string;
  lastName: string;
  answers: PronoAnswers;
  website: string;
  elapsedMs: number;
}): Promise<void> {
  if (!client) {
    if (p.website) return;
    if (p.elapsedMs < 3000) throw new Error("Trop rapide ! Prenez le temps de réfléchir 😉");
    const list = readPronos();
    list.push({ id: crypto.randomUUID(), firstName: p.firstName, lastName: p.lastName, answers: p.answers, createdAt: new Date().toISOString() });
    localStorage.setItem(LS_PRONOS, JSON.stringify(list));
    return;
  }
  const res = await client.mutations.submitProno({ ...p, answers: JSON.stringify(p.answers) });
  if (res.errors?.length) throw new Error(res.errors[0].message);
}

/** API admin : liste des pronostics, et suppression d'un pronostic si deleteId est donné. */
export async function adminPronos(code: string, deleteId?: string): Promise<Prono[]> {
  if (!client) {
    let list = readPronos();
    if (deleteId) {
      list = list.filter((p) => p.id !== deleteId);
      localStorage.setItem(LS_PRONOS, JSON.stringify(list));
    }
    return list;
  }
  const res = await client.mutations.adminPronos({ code, deleteId: deleteId ?? null });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return JSON.parse(res.data ?? "[]");
}

// ---------- Cadeaux (gérés depuis l'espace parents) ----------


const LS_GIFTS = "liste-naissance-demo-gifts";
const readGifts = (): Gift[] => JSON.parse(localStorage.getItem(LS_GIFTS) || "null") ?? [];

/** API publique : la liste des cadeaux. Si la base est encore vide, on garde la liste d'origine du code. */
export async function listGifts(): Promise<Gift[]> {
  if (!client) {
    const g = readGifts();
    return g.length ? g : initialGifts;
  }
  const res = await client.queries.listGifts();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  const list = JSON.parse(res.data ?? "[]") as Gift[];
  return list.length ? list : initialGifts;
}

export type ProductInfo = { title?: string; description?: string; image?: string; price?: number; merchant?: string; url: string };

/** Textes d'un cadeau (français envoyé, portugais reçu). */
export type GiftText = { title: string; description?: string; details?: string[] };

/** API admin des cadeaux : list, upsert, delete, seed (base vide → liste d'origine), fetch (infos produit), translate (FR → PT). */
export async function adminGifts(code: string, action: "list" | "upsert" | "delete" | "seed" | "translate-missing", payload?: unknown): Promise<Gift[]>;
export async function adminGifts(code: string, action: "fetch", payload: string): Promise<ProductInfo>;
export async function adminGifts(code: string, action: "translate", payload: GiftText): Promise<GiftText>;
export async function adminGifts(code: string, action: string, payload?: unknown): Promise<Gift[] | ProductInfo | GiftText> {
  if (!client) {
    let list = readGifts();
    if (action === "fetch") throw new Error("Récupération automatique indisponible en mode démo");
    if (action === "translate-missing") return list;
    if (action === "translate") throw new Error("Traduction automatique indisponible en mode démo");
    if (action === "seed" && !list.length) list = (payload as Gift[]).map((g, i) => ({ ...g, order: i * 10 }));
    if (action === "upsert") {
      const g = { ...(payload as Gift) };
      g.id ||= crypto.randomUUID();
      g.order ??= Date.now();
      list = list.some((x) => x.id === g.id) ? list.map((x) => (x.id === g.id ? g : x)) : [...list, g];
    }
    if (action === "delete") list = list.filter((x) => x.id !== payload);
    localStorage.setItem(LS_GIFTS, JSON.stringify(list));
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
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
const LS_SETTINGS = "liste-naissance-demo-settings";
const readSettingsLocal = (): SiteSettings => ({ ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(LS_SETTINGS) || "{}") });

/** API publique : réglages du site. */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!client) return readSettingsLocal();
  const res = await client.queries.siteSettings();
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return { ...DEFAULT_SETTINGS, ...JSON.parse(res.data ?? "{}") };
}

/** API admin : lit (sans patch) ou modifie les réglages du site. */
export async function adminSettings(code: string, patch?: Partial<SiteSettings>): Promise<SiteSettings> {
  if (!client) {
    const next = { ...readSettingsLocal(), ...patch };
    localStorage.setItem(LS_SETTINGS, JSON.stringify(next));
    return next;
  }
  const res = await client.mutations.adminSettings({ code, payload: patch ? JSON.stringify(patch) : null });
  if (res.errors?.length) throw new Error(/Code incorrect/.test(res.errors[0].message) ? "Code incorrect" : res.errors[0].message);
  return { ...DEFAULT_SETTINGS, ...JSON.parse(res.data ?? "{}") };
}
