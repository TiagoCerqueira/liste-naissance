import { useSyncExternalStore } from "react";

export type Lang = "fr" | "pt";

const LS_KEY = "liste-naissance-lang";

function detect(): Lang {
  const q = new URLSearchParams(window.location.search).get("lang");
  if (q === "fr" || q === "pt") return q;
  const saved = localStorage.getItem(LS_KEY);
  if (saved === "fr" || saved === "pt") return saved;
  return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "fr";
}

let current: Lang = detect();
document.documentElement.lang = current;
const listeners = new Set<() => void>();

export function setLang(l: Lang) {
  current = l;
  localStorage.setItem(LS_KEY, l);
  document.documentElement.lang = l;
  const url = new URL(window.location.href);
  url.searchParams.set("lang", l);
  window.history.replaceState(null, "", url);
  listeners.forEach((f) => f());
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

export const dict = {
  fr: {
    locale: "fr-FR",
    demo: "Mode démo : les réservations restent dans ce navigateur.",
    title: "Bébé arrive !",
    intro:
      "Notre famille s'agrandit et nous avons hâte de vous présenter notre petit trésor. Si vous souhaitez nous gâter, voici quelques idées qui nous feraient très plaisir.",
    due: (date: string, days: number) => `Arrivée prévue le ${date} · dans ${days} ${plural(days, "jour", "jours")}`,
    seeList: "Voir la liste",
    doProno: "Faire mon pronostic",
    howTitle: "Comment ça marche ?",
    step: "Étape",
    steps: [
      { t: "Choisissez", d: "Parcourez la liste et choisissez le cadeau qui vous fait envie." },
      { t: "Réservez", d: "Indiquez votre nom : le cadeau est marqué comme offert pour éviter les doublons." },
      { t: "Offrez", d: "Commandez-le vous-même chez le marchand et faites-le nous livrer ou apportez-le." },
    ],
    listTitle: "Notre liste",
    loading: "Chargement…",
    offeredCount: (n: number, total: number) => `${n} ${plural(n, "cadeau offert", "cadeaux offerts")} sur ${total}`,
    loadError: "Impossible de charger les réservations.",
    retry: "Réessayer",
    all: "Tout",
    categories: { Balades: "Balades", Chambre: "Chambre", Repas: "Repas", Sommeil: "Sommeil", Éveil: "Éveil", Soins: "Soins" } as Record<string, string>,
    pricesNote: "Prix indicatifs, relevés chez les marchands en décembre 2026.",
    thanksTitle: "Merci du fond du cœur",
    thanksText: "Votre présence et votre affection sont déjà le plus beau des cadeaux. Une question ? Écrivez-nous directement.",
    // Carte cadeau
    alreadyOffered: "Déjà offert",
    seeAt: (m: string) => `Voir chez ${m}`,
    reserved: "Réservé",
    iOffer: "Je l'offre",
    // Réservation
    offer: "Offrir",
    offerExplain: (m: string, price: string) => `Nous le marquons comme réservé ; vous le commandez ensuite vous-même chez ${m} (${price}).`,
    fromLabel: "De la part de",
    fromHint: "(une ou plusieurs personnes)",
    fromPlaceholder: "Marie, Paul et les enfants",
    noteLabel: "Un petit mot pour nous ?",
    optional: "(facultatif)",
    sending: "Un instant…",
    reserveBtn: "Je réserve ce cadeau",
    thanks: "Merci !",
    reservedFor: (title: string, name: string) => `« ${title} » est réservé de la part de ${name}, personne d'autre ne pourra l'offrir.`,
    orderAt: (m: string) => `Commander chez ${m}`,
    backToList: "Retour à la liste",
    alreadyTaken: "Oups, quelqu'un vient de le réserver juste avant vous ! Choisissez un autre cadeau.",
    genericError: "Une erreur est survenue.",
    close: "Fermer",
    // Pronostics
    pronoKicker: "Le jeu des pronostics",
    pronoTitle: "À vous de deviner !",
    pronoSecret: "Vos réponses restent secrètes : seuls Sophie & Tiago les verront.",
    firstName: "Votre prénom",
    lastName: "Votre nom",
    youBlock: "Vos informations",
    parentsBlock: "Pour les parents",
    onlySexRequired: "Seul « fille ou garçon » est obligatoire, le reste si vous le sentez !",
    choose: "Choisir…",
    babyBlock: "Vos pronostics sur bébé",
    mainBlock: "Le grand pronostic",
    moreBlock: "Pour aller plus loin",
    moreHint: "Tout est facultatif : répondez à ce que vous voulez !",
    fillAnswer: (label: string) => `Répondez à : ${label}`,
    dateBetween: (label: string, min: string, max: string) => `${label} : entre le ${min} et le ${max}`,
    pronoSubmit: "Valider mon pronostic",
    pronoDone: "C'est noté !",
    pronoThanks: (n: string) => `Merci ${n} ! Réponse à la naissance… on verra qui avait vu juste 😉`,
    backToSite: "Retour au site",
    pickAnswer: (label: string) => `Choisissez une réponse : ${label}`,
    between: (label: string, min: string, max: string, unit: string) => `${label} : entre ${min} et ${max} ${unit}`,
    tooFast: "Trop rapide ! Prenez le temps de réfléchir 😉",
    // Page d'annonce
    announce:
      "Nous avons l'immense joie de vous annoncer qu'un petit bout de nous deux est en route. Notre famille s'agrandit et nous avons hâte de vous le présenter !",
    pronoGame: "Le jeu des pronostics",
    pronoGameText: "Fille ou garçon ? Quel prénom ? Quel jour, à quelle heure, combien pèsera-t-il ou elle ? Faites vos paris : réponse à la naissance !",
    pageTitle: "Bébé arrive ! · Sophie & Tiago",
    buildingTitle: "Patience…",
    building: "La liste de naissance est en cours de construction.",
    buildingSoon: "Revenez très bientôt, nous préparons tout avec amour.",
    notFoundTitle: "Page introuvable",
    notFoundText: "Cette page s'est cachée sous la couette… Elle n'existe pas ou a changé d'adresse.",
    notFoundBack: "Retour à l'accueil",
    listPageTitle: "Liste de naissance · Sophie & Tiago",
    navHome: "Accueil",
    navList: "La liste",
    navProno: "Pronostic",
    homeListText: "Quelques idées de cadeaux qui nous feraient très plaisir, à réserver en un clic.",
    homePronoText: "Fille ou garçon ? Quel jour, à quelle heure ? Combien pèsera bébé ? Faites vos paris !",
    searchPlaceholder: "Rechercher un cadeau…",
    searchClear: "Effacer la recherche",
    noResults: (q: string) => `Aucun cadeau ne correspond à « ${q} ».`,
    showAll: "Tout afficher",
  },
  pt: {
    locale: "pt-PT",
    demo: "Modo de demonstração: as reservas ficam neste navegador.",
    title: "Vem aí um bebé!",
    intro:
      "A nossa família está a crescer e mal podemos esperar para vos apresentar o nosso pequeno tesouro. Se nos quiserem mimar, aqui ficam algumas ideias que nos fariam muito felizes.",
    due: (date: string, days: number) => `Chegada prevista a ${date} · daqui a ${days} ${days === 1 ? "dia" : "dias"}`,
    seeList: "Ver a lista",
    doProno: "Fazer o meu palpite",
    howTitle: "Como funciona?",
    step: "Passo",
    steps: [
      { t: "Escolham", d: "Percorram a lista e escolham o presente de que mais gostarem." },
      { t: "Reservem", d: "Indiquem o vosso nome: o presente fica marcado como oferecido para evitar repetições." },
      { t: "Ofereçam", d: "Encomendem-no diretamente na loja e mandem-no entregar em nossa casa, ou tragam-no convosco." },
    ],
    listTitle: "A nossa lista",
    loading: "A carregar…",
    offeredCount: (n: number, total: number) => `${n} ${n === 1 ? "presente oferecido" : "presentes oferecidos"} de ${total}`,
    loadError: "Não foi possível carregar as reservas.",
    retry: "Tentar de novo",
    all: "Tudo",
    categories: { Balades: "Passeios", Chambre: "Quarto", Repas: "Refeições", Sommeil: "Sono", Éveil: "Estímulo", Soins: "Cuidados" } as Record<string, string>,
    pricesNote: "Preços indicativos, consultados nas lojas em dezembro de 2026.",
    thanksTitle: "Obrigado do fundo do coração",
    thanksText: "A vossa presença e o vosso carinho já são o mais bonito dos presentes. Alguma dúvida? Escrevam-nos diretamente.",
    alreadyOffered: "Já oferecido",
    seeAt: (m: string) => `Ver em ${m}`,
    reserved: "Reservado",
    iOffer: "Eu ofereço",
    offer: "Oferecer",
    offerExplain: (m: string, price: string) => `Marcamo-lo como reservado; depois encomendam-no vocês mesmos em ${m} (${price}).`,
    fromLabel: "Da parte de",
    fromHint: "(uma ou várias pessoas)",
    fromPlaceholder: "Maria, Paulo e os miúdos",
    noteLabel: "Uma mensagem para nós?",
    optional: "(opcional)",
    sending: "Um momento…",
    reserveBtn: "Reservar este presente",
    thanks: "Obrigado!",
    reservedFor: (title: string, name: string) => `«${title}» está reservado da parte de ${name}; mais ninguém o poderá oferecer.`,
    orderAt: (m: string) => `Encomendar em ${m}`,
    backToList: "Voltar à lista",
    alreadyTaken: "Ups, alguém acabou de o reservar mesmo antes de vocês! Escolham outro presente.",
    genericError: "Ocorreu um erro.",
    close: "Fechar",
    pronoKicker: "O jogo dos palpites",
    pronoTitle: "Adivinhem!",
    pronoSecret: "As vossas respostas ficam em segredo: só a Sophie e o Tiago as vão ver.",
    firstName: "O vosso nome próprio",
    lastName: "O vosso apelido",
    youBlock: "Os vossos dados",
    parentsBlock: "Para os pais",
    onlySexRequired: "Só «menina ou menino» é obrigatório, o resto se vos apetecer!",
    choose: "Escolher…",
    babyBlock: "Os vossos palpites sobre o bebé",
    mainBlock: "O grande palpite",
    moreBlock: "Para ir mais longe",
    moreHint: "Tudo é opcional: respondam ao que quiserem!",
    fillAnswer: (label: string) => `Respondam a: ${label}`,
    dateBetween: (label: string, min: string, max: string) => `${label}: entre ${min} e ${max}`,
    pronoSubmit: "Enviar o meu palpite",
    pronoDone: "Está registado!",
    pronoThanks: (n: string) => `Obrigado, ${n}! A resposta chega com o nascimento… vamos ver quem acertou 😉`,
    backToSite: "Voltar ao site",
    pickAnswer: (label: string) => `Escolham uma resposta: ${label}`,
    between: (label: string, min: string, max: string, unit: string) => `${label}: entre ${min} e ${max} ${unit}`,
    tooFast: "Demasiado rápido! Pensem com calma 😉",
    announce:
      "É com enorme alegria que vos anunciamos que um pedacinho de nós os dois vem a caminho. A nossa família está a crescer e mal podemos esperar para vo-lo apresentar!",
    pronoGame: "O jogo dos palpites",
    pronoGameText: "Menina ou menino? Que nome? Que dia, a que horas, quanto vai pesar? Façam as vossas apostas: a resposta chega com o nascimento!",
    pageTitle: "Vem aí um bebé! · Sophie & Tiago",
    buildingTitle: "Paciência…",
    building: "A lista de nascimento está em construção.",
    buildingSoon: "Voltem muito em breve, estamos a preparar tudo com carinho.",
    notFoundTitle: "Página não encontrada",
    notFoundText: "Esta página escondeu-se debaixo do edredão… Não existe ou mudou de endereço.",
    notFoundBack: "Voltar ao início",
    listPageTitle: "Lista de nascimento · Sophie & Tiago",
    navHome: "Início",
    navList: "A lista",
    navProno: "Palpite",
    homeListText: "Algumas ideias de presentes que nos fariam muito felizes, para reservar com um clique.",
    homePronoText: "Menina ou menino? Que dia, a que horas? Quanto vai pesar o bebé? Façam as vossas apostas!",
    searchPlaceholder: "Procurar um presente…",
    searchClear: "Apagar a pesquisa",
    noResults: (q: string) => `Nenhum presente corresponde a «${q}».`,
    showAll: "Mostrar tudo",
  },
};

export type Dict = (typeof dict)["fr"];

export function useT(): Dict {
  return dict[useLang()] as Dict;
}
