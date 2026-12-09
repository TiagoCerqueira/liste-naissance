import type { DynamoDBStreamEvent } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { readNotif, sendNtfy } from "../shared/notif";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

/** Prénom seulement (le nom complet et le petit mot restent dans l'espace parents). */
const firstWord = (s: unknown) => (typeof s === "string" ? s.trim().split(/\s+/)[0]?.slice(0, 40) : "") || "Quelqu'un";

async function giftTitle(giftId: string): Promise<string | null> {
  try {
    const res = await db.send(new GetCommand({ TableName: process.env.GIFTS_TABLE, Key: { id: giftId } }));
    return typeof res.Item?.title === "string" ? res.Item.title : null;
  } catch {
    return null;
  }
}

/**
 * Déclenchée par les flux DynamoDB des tables Reservation et Pronostics (nouvelles lignes seulement).
 * Tourne après coup, à part : l'invité a déjà sa confirmation, un échec ici ne le touche jamais.
 * Ne lève jamais d'erreur (pas de nouvel essai, donc pas de notification en double).
 */
export const handler = async (event: DynamoDBStreamEvent) => {
  let notif;
  try {
    notif = await readNotif();
  } catch (e) {
    console.error("Lecture des réglages de notification impossible", e);
    return;
  }
  if (!notif?.enabled) return;

  for (const record of event.Records) {
    if (record.eventName !== "INSERT") continue;
    const img = record.dynamodb?.NewImage ?? {};
    try {
      if (img.giftId?.S) {
        const title = await giftTitle(img.giftId.S);
        await sendNtfy(
          notif.topic,
          "Cadeau réservé",
          `${firstWord(img.name?.S)} a réservé ${title ? `« ${title} »` : "un cadeau"}.`,
          "gift",
        );
      } else if (img.answers) {
        await sendNtfy(notif.topic, "Nouveau pronostic", `${firstWord(img.firstName?.S)} a fait son pronostic.`, "crystal_ball");
      }
    } catch (e) {
      console.error("Notification non envoyée", e);
    }
  }
};
