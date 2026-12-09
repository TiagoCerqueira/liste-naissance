import { randomBytes } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

/**
 * Notifications sur le téléphone des parents via ntfy (https://ntfy.sh, gratuit, sans compte).
 * Le « sujet » ntfy fait office de mot de passe : il est tiré au hasard côté serveur, rangé dans la
 * table Reglages (ligne id = "notif", jamais renvoyée par l'API publique) et affiché seulement
 * dans l'espace parents. Rien n'est écrit dans le code.
 */
export type NotifSettings = { enabled: boolean; topic: string };

const NTFY_SERVER = "https://ntfy.sh";
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TableName = process.env.SETTINGS_TABLE;
const Key = { id: "notif" };

const newTopic = () => `sophie-tiago-${randomBytes(12).toString("hex")}`;

/** Lit les réglages de notification ; sans `create`, renvoie null s'ils n'existent pas encore. */
export async function readNotif(create = false): Promise<NotifSettings | null> {
  const res = await db.send(new GetCommand({ TableName, Key }));
  const item = res.Item;
  if (item && typeof item.topic === "string" && item.topic) {
    return { enabled: item.enabled !== false, topic: item.topic };
  }
  if (!create) return null;
  const fresh: NotifSettings = { enabled: true, topic: newTopic() };
  await db.send(new PutCommand({ TableName, Item: { ...Key, ...fresh, updatedAt: new Date().toISOString() } }));
  return fresh;
}

export async function writeNotif(patch: { enabled?: boolean; newTopic?: boolean }): Promise<NotifSettings> {
  const cur = (await readNotif(true))!;
  const next: NotifSettings = {
    enabled: typeof patch.enabled === "boolean" ? patch.enabled : cur.enabled,
    topic: patch.newTopic ? newTopic() : cur.topic,
  };
  await db.send(new PutCommand({ TableName, Item: { ...Key, ...next, updatedAt: new Date().toISOString() } }));
  return next;
}

/** Envoie une notification (4 s max). Lève une erreur si ntfy ne répond pas correctement. */
export async function sendNtfy(topic: string, title: string, message: string, tags: string) {
  const res = await fetch(`${NTFY_SERVER}/${encodeURIComponent(topic)}`, {
    method: "POST",
    body: message,
    headers: {
      // Les en-têtes HTTP n'acceptent pas les accents : ntfy décode le format RFC 2047.
      Title: `=?UTF-8?B?${Buffer.from(title, "utf8").toString("base64")}?=`,
      Tags: tags,
      Click: "https://sophie-tiago.fr/la-famille",
    },
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`ntfy a répondu ${res.status}`);
}
