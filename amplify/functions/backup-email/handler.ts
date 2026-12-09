import { createHash } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { CreateEmailIdentityCommand, GetEmailIdentityCommand, SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { ChangeResourceRecordSetsCommand, Route53Client } from "@aws-sdk/client-route-53";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const ses = new SESv2Client({});
const r53 = new Route53Client({});

const TO = (process.env.BACKUP_EMAIL ?? "").trim();
const DOMAIN = process.env.BACKUP_DOMAIN ?? "";
const ZONE_ID = process.env.BACKUP_ZONE_ID ?? "";
const STATE_KEY = { id: "sauvegarde" }; // ligne d'état dans la table des réglages (jamais lue par le site)
const WEEK_MS = 7 * 24 * 3600 * 1000;

const TABLES: Record<string, string | undefined> = {
  cadeaux: process.env.GIFTS_TABLE,
  reservations: process.env.TABLE_NAME,
  pronostics: process.env.PRONOS_TABLE,
  reglages: process.env.SETTINGS_TABLE,
};

async function scan(TableName: string) {
  const items: Record<string, unknown>[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...(res.Items ?? []));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items.sort((a, b) => String(a.id ?? a.giftId).localeCompare(String(b.id ?? b.giftId)));
}

/** Statut SES d'une identité (adresse ou domaine) : "verified", "pending" ou "missing". */
async function identityStatus(identity: string) {
  try {
    const res = await ses.send(new GetEmailIdentityCommand({ EmailIdentity: identity }));
    return res.VerifiedForSendingStatus ? "verified" : "pending";
  } catch (e) {
    if ((e as Error).name === "NotFoundException") return "missing";
    throw e;
  }
}

/** Prépare l'envoi : le domaine (DKIM posé dans Route 53) et l'adresse de réception (lien de confirmation). */
async function ensureIdentities() {
  if (DOMAIN && ZONE_ID && (await identityStatus(DOMAIN)) === "missing") {
    const res = await ses.send(new CreateEmailIdentityCommand({ EmailIdentity: DOMAIN }));
    const tokens = res.DkimAttributes?.Tokens ?? [];
    await r53.send(new ChangeResourceRecordSetsCommand({
      HostedZoneId: ZONE_ID,
      ChangeBatch: {
        Comment: "DKIM SES pour les sauvegardes du site",
        Changes: tokens.map((t) => ({
          Action: "UPSERT",
          ResourceRecordSet: {
            Name: `${t}._domainkey.${DOMAIN}`,
            Type: "CNAME",
            TTL: 1800,
            ResourceRecords: [{ Value: `${t}.dkim.amazonses.com` }],
          },
        })),
      },
    }));
    console.log(`Domaine ${DOMAIN} ajouté à SES (DKIM posé dans Route 53).`);
  }
  const to = await identityStatus(TO);
  if (to === "missing") {
    await ses.send(new CreateEmailIdentityCommand({ EmailIdentity: TO }));
    console.log("E-mail de confirmation AWS envoyé à l'adresse de sauvegarde : cliquer sur le lien.");
  }
  const domainOk = DOMAIN ? (await identityStatus(DOMAIN)) === "verified" : false;
  return { toOk: to === "verified", from: domainOk ? `Liste de naissance <sauvegarde@${DOMAIN}>` : TO };
}

export const handler = async (event: { force?: boolean } = {}) => {
  if (!TO) {
    console.log("BACKUP_EMAIL non défini dans Amplify : pas d'envoi.");
    return "pas d'adresse";
  }

  const data: Record<string, Record<string, unknown>[]> = {};
  for (const [name, table] of Object.entries(TABLES)) data[name] = table ? await scan(table) : [];
  data.reglages = data.reglages.filter((r) => r.id !== STATE_KEY.id);

  const hash = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  const state = (await db.send(new GetCommand({ TableName: TABLES.reglages, Key: STATE_KEY }))).Item;
  const lastSent = state?.sentAt ? Date.parse(String(state.sentAt)) : 0;
  if (!event.force && state?.hash === hash && Date.now() - lastSent < WEEK_MS) {
    console.log("Aucun changement depuis le dernier envoi.");
    return "inchangé";
  }

  const { toOk, from } = await ensureIdentities();
  if (!toOk) return "adresse pas encore confirmée";

  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const reserved = new Set(data.reservations.map((r) => r.giftId));
  const summary = [
    `Sauvegarde du site sophie-tiago.fr du ${now.toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}.`,
    "",
    `Cadeaux : ${data.cadeaux.length} (dont ${data.cadeaux.filter((g) => reserved.has(g.id)).length} réservés)`,
    `Réservations : ${data.reservations.length}`,
    `Pronostics : ${data.pronostics.length}`,
    "",
    "Réservations :",
    ...data.reservations.map((r) => `- ${r.name} → ${data.cadeaux.find((g) => g.id === r.giftId)?.title ?? r.giftId}`),
    "",
    "Le fichier joint contient toutes les données (à garder : il permet de tout restaurer).",
    "E-mail envoyé seulement quand quelque chose a changé, et au moins une fois par semaine.",
  ].join("\n");

  const json = JSON.stringify({ date: now.toISOString(), ...data }, null, 2);
  const boundary = `b-${hash.slice(0, 16)}`;
  const raw = [
    `From: ${from}`,
    `To: ${TO}`,
    `Subject: =?UTF-8?B?${Buffer.from(`Sauvegarde liste de naissance – ${date}`).toString("base64")}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(summary).toString("base64").replace(/.{76}/g, "$&\r\n"),
    `--${boundary}`,
    `Content-Type: application/json; name="sauvegarde-${date}.json"`,
    `Content-Disposition: attachment; filename="sauvegarde-${date}.json"`,
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(json).toString("base64").replace(/.{76}/g, "$&\r\n"),
    `--${boundary}--`,
    "",
  ].join("\r\n");

  await ses.send(new SendEmailCommand({ Content: { Raw: { Data: Buffer.from(raw) } } }));
  await db.send(new PutCommand({ TableName: TABLES.reglages, Item: { ...STATE_KEY, hash, sentAt: now.toISOString() } }));
  console.log("Sauvegarde envoyée.");
  return "envoyé";
};
