import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";

export type Offrande = {
  id: string;
  giftId: string;
  kind: "reservation" | "participation";
  name: string;
  message?: string | null;
  amount?: number | null;
  createdAt?: string;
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

export async function listOffrandes(): Promise<Offrande[]> {
  if (!client) return readLocal();
  const all: Offrande[] = [];
  let nextToken: string | null | undefined;
  do {
    const res = await client.models.Offrande.list({ limit: 1000, nextToken });
    if (res.errors?.length) throw new Error(res.errors[0].message);
    all.push(...(res.data as Offrande[]));
    nextToken = res.nextToken;
  } while (nextToken);
  return all;
}

export async function addOffrande(o: Omit<Offrande, "id" | "createdAt">): Promise<void> {
  if (!client) {
    const list = readLocal();
    list.push({ ...o, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
    localStorage.setItem(LS_KEY, JSON.stringify(list));
    return;
  }
  const res = await client.models.Offrande.create(o);
  if (res.errors?.length) throw new Error(res.errors[0].message);
}
