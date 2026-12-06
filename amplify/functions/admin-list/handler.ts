import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { checkCode } from "../shared/code";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

type Args = { arguments: { code: string } };

/** API admin : toutes les réservations, seulement avec le bon code. */
export const handler = async (event: Args) => {
  await checkCode(event.arguments.code);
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
