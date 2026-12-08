/**
 * Réglages du site : modifiez ce fichier puis poussez sur GitHub,
 * Amplify redéploie tout seul.
 */
export const config = {
  parents: "Sophie & Tiago",
  /** Date prévue, ex. "2027-04-15". Laisser vide pour ne pas l'afficher. */
  dueDate: "",
  /**
   * Le réglage « en construction » se change dans l'espace parents /la-famille.
   * Pour voir quand même la vraie liste pendant la construction : ouvrir une fois
   * https://sophie-tiago.fr/?apercu=<ce mot> ; l'appareil s'en souvient.
   * ?apercu=non pour revenir à la page « en construction » sur cet appareil.
   */
  motApercu: "petit-tresor",
};

const LS_APERCU = "liste-naissance-apercu";
function apercu(): boolean {
  const url = new URL(window.location.href);
  const q = url.searchParams.get("apercu");
  if (q !== null) {
    if (q === config.motApercu) localStorage.setItem(LS_APERCU, q);
    else localStorage.removeItem(LS_APERCU);
    url.searchParams.delete("apercu");
    window.history.replaceState(null, "", url);
  }
  return localStorage.getItem(LS_APERCU) === config.motApercu;
}

/** true si cet appareil a ouvert le site avec ?apercu=<motApercu> (voir la vraie liste pendant la construction). */
export const apercuParents = apercu();
