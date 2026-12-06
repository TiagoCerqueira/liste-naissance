import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";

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
