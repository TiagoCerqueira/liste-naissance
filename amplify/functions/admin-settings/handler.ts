import { checkCode } from "../shared/code";
import { readSettings, writeSettings } from "../shared/settings";

type Args = { arguments: { code: string; payload?: string | null } };

/** API admin (code vérifié côté serveur) : sans payload, lit les réglages ; avec payload JSON, les modifie. */
export const handler = async (event: Args): Promise<string> => {
  const { code, payload } = event.arguments;
  await checkCode(code);
  if (!payload) return JSON.stringify(await readSettings());
  return JSON.stringify(await writeSettings(JSON.parse(payload)));
};
