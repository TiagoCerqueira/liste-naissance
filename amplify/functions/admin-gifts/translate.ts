import { TranslateClient, TranslateTextCommand } from "@aws-sdk/client-translate";

const tr = new TranslateClient({});

/** Traduit un texte français en portugais du Portugal (Amazon Translate). */
async function toPt(text: string): Promise<string> {
  const res = await tr.send(
    new TranslateTextCommand({ Text: text, SourceLanguageCode: "fr", TargetLanguageCode: "pt-PT" }),
  );
  return res.TranslatedText ?? "";
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Version portugaise d'un cadeau : titre, description et détails (une ligne par détail). */
export async function translateGift(payload: string) {
  const g = JSON.parse(payload || "{}") as Record<string, unknown>;
  const title = clip(g.title, 150);
  const description = clip(g.description, 500);
  const details = (Array.isArray(g.details) ? g.details : []).map((x) => clip(x, 200)).filter(Boolean).slice(0, 20);
  const [ptTitle, ptDescription, ...ptDetails] = await Promise.all(
    [title, description, ...details].map((t) => (t ? toPt(t) : Promise.resolve(""))),
  );
  return { title: ptTitle, description: ptDescription, details: ptDetails };
}
