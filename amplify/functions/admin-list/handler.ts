import { createHash, timingSafeEqual } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// Empreinte SHA-256 du code de l'espace parents (le code n'est pas stocké en clair).
const CODE_HASH = Buffer.from("c25683e055bef380af1bb029b3cfd13d770fcc41393efd937494adfa783202df", "hex");

type Args = { arguments: { code: string } };

/** API admin : toutes les réservations, seulement avec le bon code. */
export const handler = async (event: Args) => {
  const given = createHash("sha256").update((event.arguments.code ?? "").trim()).digest();
  if (!timingSafeEqual(given, CODE_HASH)) {
    await new Promise((r) => setTimeout(r, 1500)); // ralentit les essais au hasard
    throw new Error("Code incorrect");
  }
  const items: Record<string, unknown>[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await db.send(new ScanCommand({ TableName: process.env.TABLE_NAME, ExclusiveStartKey }));
    items.push(...(res.Items ?? []));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items.map((i) => ({
    giftId: i.giftId as string,
    name: i.name as string,
    message: (i.message as string | undefined) ?? null,
    createdAt: i.createdAt as string,
  }));
};
