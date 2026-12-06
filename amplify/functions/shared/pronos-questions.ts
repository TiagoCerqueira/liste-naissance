/**
 * Questions du quiz de pronostics, partagées entre le site et le serveur.
 * Pour ajouter un pronostic : ajouter une entrée ici, pousser, c'est tout.
 */
export type PronoQuestion = {
  id: string;
  label: string;
  options: { value: string; label: string; emoji?: string }[];
};

export const pronoQuestions: PronoQuestion[] = [
  {
    id: "sexe",
    label: "Fille ou garçon ?",
    options: [
      { value: "fille", label: "Une fille", emoji: "🎀" },
      { value: "garcon", label: "Un garçon", emoji: "🧸" },
    ],
  },
];
