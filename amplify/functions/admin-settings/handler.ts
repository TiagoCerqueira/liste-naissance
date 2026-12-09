import { checkCode } from "../shared/code";
import { readNotif, sendNtfy, writeNotif } from "../shared/notif";
import { readSettings, writeSettings } from "../shared/settings";

type Args = { arguments: { code: string; payload?: string | null } };

type Patch = {
  enConstruction?: boolean;
  // Notifications téléphone : activer/couper, envoyer un test, changer de sujet (si le lien a fuité).
  notif?: { enabled?: boolean; test?: boolean; newTopic?: boolean };
};

/**
 * API admin (code vérifié côté serveur) : sans payload, lit les réglages ; avec payload JSON, les modifie.
 * La réponse contient aussi `notif` (sujet ntfy), réservé à l'espace parents.
 */
export const handler = async (event: Args): Promise<string> => {
  const { code, payload } = event.arguments;
  await checkCode(code);
  const patch: Patch = payload ? JSON.parse(payload) : {};

  const settings = typeof patch.enConstruction === "boolean" ? await writeSettings(patch) : await readSettings();
  const notif = patch.notif && (typeof patch.notif.enabled === "boolean" || patch.notif.newTopic)
    ? await writeNotif(patch.notif)
    : await readNotif(true);
  if (patch.notif?.test && notif) {
    await sendNtfy(notif.topic, "Test", "Les notifications de la liste de naissance fonctionnent !", "tada");
  }
  return JSON.stringify({ ...settings, notif });
};
