import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { checkCode } from "../shared/code";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

type Args = { arguments: { code: string; deleteId?: string | null } };

/** API admin : liste des pronostics (et suppression d'un pronostic si deleteId est fourni). */
export const handler = async (event: Args): Promise<string> => {
  await checkCode(event.arguments.code);
  const TableName = process.env.PRONOS_TABLE;
  if (event.arguments.deleteId) {
    await db.send(new DeleteCommand({ TableName, Key: { id: event.arguments.deleteId } }));
  }
  const items: Record<string, unknown>[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const res = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...(res.Items ?? []));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return JSON.stringify(items);
};
