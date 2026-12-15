import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BatchWriteCommand, DeleteCommand, DynamoDBDocumentClient, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { checkCode } from "../shared/code";
import { fetchProduct } from "./fetch-product";
import { translateGift } from "./translate";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const TableName = process.env.GIFTS_TABLE;

type Args = { arguments: { code: string; action: string; payload?: string | null } };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined) || undefined;
const strList = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => str(x, 200)).filter((x): x is string => Boolean(x)).slice(0, 20) : undefined;

/** Nettoie un cadeau envoyé par l'espace parents. */
function sanitize(g: Record<string, unknown>) {
  const title = str(g.title, 150);
  const url = str(g.url, 1000);
  const price = Number(g.price);
  if (!title) throw new Error("Titre obligatoire");
  if (!url || !/^https?:\/\//.test(url)) throw new Error("Lien invalide");
  if (!Number.isFinite(price) || price < 0 || price > 100000) throw new Error("Prix invalide");
  const pt = (g.pt ?? {}) as Record<string, unknown>;
  const image = str(g.image, 1000);
  return {
    id: str(g.id, 100) ?? randomUUID(),
    order: Number.isFinite(Number(g.order)) ? Number(g.order) : Date.now(),
    category: str(g.category, 40) ?? "Divers",
    title,
    description: str(g.description, 500),
    details: strList(g.details),
    price: Math.round(price * 100) / 100,
    merchant: str(g.merchant, 80) ?? new URL(url).hostname.replace(/^www\./, ""),
    url,
    image: image && /^https?:\/\//.test(image) ? image : undefined,
    icon: str(g.icon, 20) ?? "gift",
    extraLinks: Array.isArray(g.extraLinks) ? g.extraLinks.slice(0, 5) : undefined,
    pt: {
      title: str(pt.title, 150),
      description: str(pt.description, 500),
      details: strList(pt.details),
    },
  };
}

async function scanAll() {
  const items: Record<string, unknown>[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...(res.Items ?? []));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
}

/**
 * API admin des cadeaux (code vérifié côté serveur). Actions :
 * - list : tous les cadeaux
 * - upsert (payload = cadeau JSON) : ajoute ou modifie
 * - delete (payload = id) : supprime
 * - seed (payload = liste JSON) : remplit la base si elle est vide (import de la liste d'origine)
 * - fetch (payload = URL) : récupère titre, image, prix… depuis la page du produit
 * - translate (payload = { title, description, details } en français) : version portugaise (pt-PT)
 * - translate-missing : traduit et enregistre les cadeaux qui n'ont pas encore de version portugaise
 * Renvoie toujours du JSON (la liste à jour, ou le produit récupéré).
 */
export const handler = async (event: Args): Promise<string> => {
  const { code, action, payload } = event.arguments;
  await checkCode(code);

  switch (action) {
    case "list":
      break;
    case "upsert": {
      const item = sanitize(JSON.parse(payload ?? "{}"));
      await db.send(new PutCommand({ TableName, Item: item }));
      break;
    }
    case "delete":
      if (!payload) throw new Error("id manquant");
      await db.send(new DeleteCommand({ TableName, Key: { id: payload } }));
      break;
    case "seed": {
      if ((await scanAll()).length) break; // déjà remplie : on ne touche à rien
      const list = (JSON.parse(payload ?? "[]") as Record<string, unknown>[]).map((g, i) => sanitize({ ...g, order: i * 10 }));
      for (let i = 0; i < list.length; i += 25) {
        await db.send(
          new BatchWriteCommand({ RequestItems: { [TableName!]: list.slice(i, i + 25).map((Item) => ({ PutRequest: { Item } })) } }),
        );
      }
      break;
    }
    case "fetch":
      return JSON.stringify(await fetchProduct(payload ?? ""));
    case "translate":
      return JSON.stringify(await translateGift(payload ?? ""));
    case "translate-missing":
      for (const g of await scanAll()) {
        if ((g.pt as { title?: string } | undefined)?.title) continue;
        const pt = await translateGift(JSON.stringify(g));
        await db.send(new PutCommand({ TableName, Item: sanitize({ ...g, pt }) }));
      }
      break;
    default:
      throw new Error("Action inconnue");
  }
  return JSON.stringify(await scanAll());
};
