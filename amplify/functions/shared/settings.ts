import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

/** Réglages du site, modifiables depuis l'espace parents (une seule ligne, id = "site"). */
export type SiteSettings = { enConstruction: boolean };

export const DEFAULT_SETTINGS: SiteSettings = { enConstruction: true };

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TableName = process.env.SETTINGS_TABLE;
const Key = { id: "site" };

export async function readSettings(): Promise<SiteSettings> {
  const res = await db.send(new GetCommand({ TableName, Key }));
  const item = res.Item ?? {};
  return {
    enConstruction: typeof item.enConstruction === "boolean" ? item.enConstruction : DEFAULT_SETTINGS.enConstruction,
  };
}

export async function writeSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const next = { ...(await readSettings()) };
  if (typeof patch.enConstruction === "boolean") next.enConstruction = patch.enConstruction;
  await db.send(new PutCommand({ TableName, Item: { ...Key, ...next, updatedAt: new Date().toISOString() } }));
  return next;
}
