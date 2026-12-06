/**
 * Récupère les infos d'un produit depuis sa page web :
 * balises Open Graph, données structurées JSON-LD (schema.org Product) et microdonnées.
 * Meilleur effort : certains sites bloquent les robots, les parents complètent alors à la main.
 */
export type ProductInfo = { title?: string; description?: string; image?: string; price?: number; merchant?: string; url: string };

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();

function meta(html: string, keys: string[]): string | undefined {
  for (const k of keys) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*content=["']([^"']*)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name|itemprop)=["']${k}["']`, "i");
    const m = html.match(re1) ?? html.match(re2);
    if (m?.[1]) return decode(m[1]);
  }
  return undefined;
}

const toPrice = (v: unknown): number | undefined => {
  if (v === undefined || v === null) return undefined;
  let s = String(v).replace(/[^\d.,]/g, "");
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/,/g, "");
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

function fromJsonLd(html: string): Partial<ProductInfo> {
  const out: Partial<ProductInfo> = {};
  const blocks = html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) ?? [];
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    const o = node as Record<string, unknown>;
    const type = ([] as unknown[]).concat(o["@type"] ?? []).map(String);
    if (type.some((t) => /Product/i.test(t))) {
      out.title ??= typeof o.name === "string" ? decode(o.name) : undefined;
      out.description ??= typeof o.description === "string" ? decode(o.description) : undefined;
      const img = Array.isArray(o.image) ? o.image[0] : o.image;
      out.image ??= typeof img === "string" ? img : typeof (img as { url?: string })?.url === "string" ? (img as { url: string }).url : undefined;
      const offers = ([] as unknown[]).concat(o.offers ?? []);
      for (const of of offers) {
        const r = of as Record<string, unknown>;
        out.price ??= toPrice(r.price ?? r.lowPrice ?? (r.priceSpecification as Record<string, unknown>)?.price);
      }
    }
    Object.values(o).forEach(visit);
  };
  for (const b of blocks) {
    try {
      visit(JSON.parse(b.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "")));
    } catch {
      /* JSON-LD invalide : on ignore */
    }
  }
  return out;
}

export async function fetchProduct(rawUrl: string): Promise<ProductInfo> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error("Lien invalide");
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error("Lien invalide");

  const res = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(12000),
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "fr-FR,fr;q=0.9",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) throw new Error(`Le site a refusé la lecture (erreur ${res.status}). Remplissez à la main.`);
  const html = (await res.text()).slice(0, 2_000_000);

  const ld = fromJsonLd(html);
  const titleTag = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
  const info: ProductInfo = {
    url: url.toString(),
    title: meta(html, ["og:title", "twitter:title"]) ?? ld.title ?? (titleTag ? decode(titleTag) : undefined),
    description: meta(html, ["og:description", "description", "twitter:description"]) ?? ld.description,
    image: meta(html, ["og:image", "og:image:secure_url", "twitter:image"]) ?? ld.image,
    price:
      toPrice(meta(html, ["product:price:amount", "og:price:amount", "price"])) ??
      ld.price ??
      toPrice(html.match(/itemprop=["']price["'][^>]*content=["']([^"']+)["']/i)?.[1]),
    merchant: meta(html, ["og:site_name"]) ?? url.hostname.replace(/^www\./, ""),
  };
  if (info.image && !/^https?:/.test(info.image)) info.image = new URL(info.image, url).toString();
  if (info.description && info.description.length > 220) info.description = info.description.slice(0, 217) + "…";
  return info;
}
