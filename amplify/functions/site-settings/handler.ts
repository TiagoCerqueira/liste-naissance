import { readSettings } from "../shared/settings";

/** API publique : les réglages du site (JSON), par ex. { "enConstruction": true }. */
export const handler = async (): Promise<string> => JSON.stringify(await readSettings());
