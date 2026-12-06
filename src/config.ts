/**
 * Réglages du site : modifiez ce fichier puis poussez sur GitHub,
 * Amplify redéploie tout seul.
 */
export const config = {
  parents: "Sophie & Tiago",
  /** Date prévue, ex. "2027-04-15". Laisser vide pour ne pas l'afficher. */
  dueDate: "",
  /**
   * Comment nous envoyer une participation (cadeaux à plusieurs).
   * Laisser vide ce qui ne sert pas. Si tout est vide, le site dit
   * simplement que les parents donneront les détails.
   */
  payment: {
    lydia: "", // ex. "https://lydia.me/xxxx" ou lien de cagnotte
    paypal: "", // ex. "https://paypal.me/xxxx"
    iban: "", // ex. "FR76 ...."
  },
};
