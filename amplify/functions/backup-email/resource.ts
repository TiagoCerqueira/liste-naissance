import { defineFunction } from "@aws-amplify/backend";

/**
 * Sauvegarde automatique : chaque matin (8 h à Paris en hiver), si les données ont changé
 * depuis le dernier envoi (ou au moins une fois par semaine), envoie par e-mail un fichier
 * JSON avec toutes les tables (cadeaux, réservations, pronostics, réglages).
 */
export const backupEmail = defineFunction({
  name: "backup-email",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 60,
  schedule: "0 7 * * ? *",
});
