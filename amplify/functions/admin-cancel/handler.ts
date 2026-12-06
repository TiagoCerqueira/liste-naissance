import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { checkCode } from "../shared/code";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

type Args = { arguments: { code: string; giftId: string } };

/** API admin : annule la réservation d'un cadeau (le cadeau redevient disponible). */
export const handler = async (event: Args): Promise<boolean> => {
  await checkCode(event.arguments.code);
  await db.send(new DeleteCommand({ TableName: process.env.TABLE_NAME, Key: { giftId: event.arguments.giftId } }));
  return true;
};
