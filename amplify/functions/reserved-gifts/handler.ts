import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

/** API publique : renvoie uniquement les identifiants des cadeaux déjà réservés. */
export const handler = async (): Promise<string[]> => {
  const ids: string[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await db.send(
      new ScanCommand({ TableName: process.env.TABLE_NAME, ProjectionExpression: "giftId", ExclusiveStartKey }),
    );
    for (const item of res.Items ?? []) ids.push(item.giftId as string);
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return ids;
};
