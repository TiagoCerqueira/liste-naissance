export type Gift = {
  id: string;
  /** Ordre d'affichage (géré par la base) */
  order?: number;
  category: string;
  title: string;
  description?: string;
  details?: string[];
  price: number;
  merchant: string;
  url: string;
  extraLinks?: { label: string; labelPt?: string; url: string }[];
  image?: string;
  icon: string;
  note?: string;
  /** Traduction portugaise (titre, description, détails) */
  pt?: { title: string; description?: string; details?: string[] };
};

/** Contenu repris de la note « Baby is coming ». Prix indicatifs relevés le 6 décembre 2026. */
export const gifts: Gift[] = [
  {
    id: "poussette-cybex-epriam",
    category: "Balades",
    title: "Poussette Cybex e-Priam",
    description: "Notre configuration rêvée.",
    details: [
      "Châssis e-Priam Style Collection, Rosegold",
      "Siège Cloud S, Amber Brown",
      "Base S, Black",
      "Nacelle pliable Luxe Priam, Cozy Beige",
      "Habillage de siège Priam / e-Priam, Cozy Beige",
    ],
    price: 2489.75,
    merchant: "Cybex",
    url: "https://www.cybex-online.com/fr/fr/p/Set_ST_PL_ePriam_EN.html",
    icon: "stroller",
    pt: { title: "Carrinho Cybex e-Priam", description: "A nossa configuração de sonho.", details: ["Chassis e-Priam Style Collection, Rosegold", "Assento Cloud S, Amber Brown", "Base S, Black", "Alcofa dobrável Luxe Priam, Cozy Beige", "Capa de assento Priam / e-Priam, Cozy Beige"] },
  },
  {
    id: "chambre-sauthon-my-love",
    category: "Chambre",
    title: "Chambre évolutive My Love",
    description: "Lit 140×70 évolutif et commode à langer 2 tiroirs, chêne vintage, par Sauthon.",
    price: 714.2,
    merchant: "Sauthon",
    url: "https://www.sauthon.com/fr/nos-chambres-completes-trio/4037-chambre-bebe-duo-evolutive-my-love-lit-140x70-evolutif-et-commode-a-langer-2-tiroirs-chene-vintage-3500760137642.html",
    image: "https://www.sauthon.com/52686-large_default/chambre-bebe-duo-evolutive-my-love-lit-140x70-evolutif-et-commode-a-langer-2-tiroirs-chene-vintage.jpg",
    icon: "bed",
    pt: { title: "Quarto evolutivo My Love", description: "Cama evolutiva 140×70 e cómoda com muda-fraldas e 2 gavetas, carvalho vintage, da Sauthon." },
  },
  {
    id: "chaise-tripp-trapp",
    category: "Repas",
    title: "Chaise haute Tripp Trapp",
    description: "Avec Baby Set et plateau, par Stokke.",
    price: 309,
    merchant: "Stokke",
    url: "https://www.stokke.com/FRA/fr-fr/chaises-hautes/tripp-trapp/tripp-trapp-highchair-tray.html",
    icon: "chair",
    pt: { title: "Cadeira alta Tripp Trapp", description: "Com Baby Set e tabuleiro, da Stokke." },
  },
  {
    id: "preparateur-biberons",
    category: "Repas",
    title: "Préparateur de biberons",
    description: "Baby Brezza Formula Pro Mini : le biberon prêt en quelques secondes.",
    price: 199,
    merchant: "Bambinou",
    url: "https://www.bambinou.com/preparateur-de-biberons-formula-pro-mini-babybrezza",
    image: "https://www.bambinou.com/media/catalog/product/p/r/preparateur-de-biberons-formula-pro-mini-babybrezza-bambinou-face-zoom.jpg",
    icon: "bottle",
    pt: { title: "Máquina de preparar biberões", description: "Baby Brezza Formula Pro Mini: o biberão pronto em poucos segundos." },
  },
  {
    id: "babyphone-momcozy",
    category: "Sommeil",
    title: "Babyphone sans wifi",
    description: "Écran 5 pouces, double mode, Momcozy BM04.",
    price: 199.99,
    merchant: "Momcozy",
    url: "https://fr.momcozy.com/products/5-inch-dual-mode-smart-baby-monitor-bm04",
    image: "https://fr.momcozy.com/cdn/shop/files/01_4c42530c-411e-49a8-86a5-729bfa32119c.jpg?v=1777963391",
    icon: "monitor",
    pt: { title: "Intercomunicador sem wi-fi", description: "Ecrã de 5 polegadas, modo duplo, Momcozy BM04." },
  },
  {
    id: "transat-alpha",
    category: "Éveil",
    title: "Transat connecté",
    description: "Balancelle électrique Alpha, coloris beige.",
    price: 99.8,
    merchant: "Bébé2Luxe",
    url: "https://www.bebe2luxe.fr/fr/208-365-alpha.html#/39-couleur-beige",
    image: "https://media.bebe2luxe.fr/1833-large_default/alpha.jpg",
    icon: "rocker",
    pt: { title: "Espreguiçadeira elétrica", description: "Baloiço elétrico Alpha, cor bege." },
  },
  {
    id: "deco-nuage-ourson",
    category: "Chambre",
    title: "Déco murale nuage & nounours",
    description: "Applique lumineuse nuage avec un ourson, à personnaliser avec le prénom.",
    price: 88.97,
    merchant: "Etsy",
    url: "https://www.etsy.com/fr/listing/4396406808/applique-murale-pour-chambre-denfant-12",
    extraLinks: [{ label: "Notre inspiration", labelPt: "A nossa inspiração", url: "https://pin.it/12B9FtT9M" }],
    image: "https://i.etsystatic.com/59741173/r/il/01b07d/7392036333/il_1080xN.7392036333_iiqb.jpg",
    icon: "cloud",
    pt: { title: "Decoração de parede nuvem e ursinho", description: "Candeeiro de parede em forma de nuvem com um ursinho, personalizável com o nome." },
  },
  {
    id: "matelas-langer-twistshake",
    category: "Chambre",
    title: "Matelas à langer",
    description: "Rembourré et déperlant, coloris Mocha, par Twistshake.",
    price: 64.99,
    merchant: "Twistshake",
    url: "https://twistshake.com/fr/p/twistshake-changing-mat-faded-mocha",
    image: "https://products.twistshake.com/images/2572_8dcb53e5f5-mocha_changing-original.jpg",
    icon: "bed",
    pt: { title: "Colchão muda-fraldas", description: "Almofadado e impermeável, cor Mocha, da Twistshake." },
  },
  {
    id: "mouche-bebe",
    category: "Soins",
    title: "Mouche-bébé électrique",
    description: "SniffEase 2-en-1, spray et aspiration, Momcozy.",
    price: 62.99,
    merchant: "Momcozy",
    url: "https://fr.momcozy.com/products/2-in-1-spray-suction-electric-nasal-aspirator",
    image: "https://fr.momcozy.com/cdn/shop/files/BN07-1.jpg?v=1777963392",
    icon: "drop",
    pt: { title: "Aspirador nasal elétrico", description: "SniffEase 2 em 1, spray e aspiração, Momcozy." },
  },
  {
    id: "lime-ongles",
    category: "Soins",
    title: "Lime à ongles électrique",
    description: "Silencieuse, pour les toutes petites mains. Momcozy.",
    price: 29.99,
    merchant: "Momcozy",
    url: "https://fr.momcozy.com/products/momcozy-electric-baby-nail-file",
    image: "https://fr.momcozy.com/cdn/shop/files/1.1_1951c751-1c8c-456c-9e0a-24ef0eae63f6.jpg?v=1777303832",
    icon: "hand",
    pt: { title: "Lima de unhas elétrica", description: "Silenciosa, para as mãozinhas mais pequenas. Momcozy." },
  },
];

/** Texte d'un cadeau dans la langue choisie. */
export const giftText = (g: Gift, lang: "fr" | "pt") => ({
  title: (lang === "pt" && g.pt?.title) || g.title,
  description: (lang === "pt" && g.pt?.description) || g.description,
  details: (lang === "pt" && g.pt?.details) || g.details,
});
