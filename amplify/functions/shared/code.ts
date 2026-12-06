import { createHash, timingSafeEqual } from "node:crypto";

// Empreinte SHA-256 du code de l'espace parents (le code n'est pas stocké en clair).
const CODE_HASH = Buffer.from("c25683e055bef380af1bb029b3cfd13d770fcc41393efd937494adfa783202df", "hex");

/** Lève « Code incorrect » (après un délai, pour ralentir les essais) si le code est faux. */
export async function checkCode(code: string | undefined | null) {
  const given = createHash("sha256").update((code ?? "").trim()).digest();
  if (!timingSafeEqual(given, CODE_HASH)) {
    await new Promise((r) => setTimeout(r, 1500));
    throw new Error("Code incorrect");
  }
}
