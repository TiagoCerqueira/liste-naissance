import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { isEmpty, parseAnswer, pronoQuestions, type PronoAnswers } from "../shared/pronos-questions";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

type Args = {
  arguments: {
    firstName: string;
    lastName: string;
    answers: string; // JSON { questionId: value }
    website?: string | null; // pot de miel : champ invisible, doit rester vide
    elapsedMs: number; // temps passé sur le formulaire
  };
};

const clean = (s: unknown, max: number) => (typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, max) : "");

/** API publique : enregistre un pronostic. Anti-robot : pot de miel + temps minimal de remplissage. */
export const handler = async (event: Args): Promise<boolean> => {
  const a = event.arguments;
  if (a.website) return true; // robot : on fait semblant d'accepter sans rien enregistrer
  if (!(a.elapsedMs >= 3000)) throw new Error("Trop rapide ! Prenez le temps de réfléchir 😉");

  const firstName = clean(a.firstName, 60);
  const lastName = clean(a.lastName, 60);
  if (!firstName || !lastName) throw new Error("Prénom et nom obligatoires");

  let raw: Record<string, unknown>;
  try {
    raw = typeof a.answers === "string" ? JSON.parse(a.answers) : (a.answers as Record<string, unknown>);
  } catch {
    throw new Error("Réponses invalides");
  }
  const answers: PronoAnswers = {};
  for (const q of pronoQuestions) {
    if (q.optional && isEmpty(raw?.[q.id])) continue;
    const v = parseAnswer(q, raw?.[q.id]);
    if (v === null) {
      throw new Error(
        q.kind === "number" ? `${q.label} : entre ${q.min} et ${q.max} ${q.unit}`
        : q.kind === "date" ? `${q.label} : entre le ${q.min} et le ${q.max}`
        : `Réponse manquante : ${q.label}`,
      );
    }
    answers[q.id] = v;
  }

  await db.send(
    new PutCommand({
      TableName: process.env.PRONOS_TABLE,
      Item: { id: randomUUID(), firstName, lastName, answers, createdAt: new Date().toISOString() },
    }),
  );
  return true;
};
