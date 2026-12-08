/**
 * Réglages du site : modifiez ce fichier puis poussez sur GitHub,
 * Amplify redéploie tout seul.
 */
export const config = {
  parents: "Sophie & Tiago",
  /** Date prévue, ex. "2027-04-15". Laisser vide pour ne pas l'afficher. */
  dueDate: "",
  /**
   * Feature flag « en construction » : true = le site public (/ et /pronostics)
   * affiche seulement « La liste de naissance est en cours de construction ».
   * false = le site fonctionne normalement. L'espace parents /la-famille reste accessible.
   * Peut aussi être forcé sans toucher au code avec la variable d'environnement Amplify
   * VITE_EN_CONSTRUCTION = "true" ou "false" (puis « Redéployer cette version »).
   */
  enConstruction: true,
  /**
   * Pour voir quand même le vrai site pendant la construction : ouvrir une fois
   * https://sophie-tiago.fr/?apercu=<ce mot> ; l'appareil s'en souvient.
   * ?apercu=non pour revenir à la page « en construction » sur cet appareil.
   */
  motApercu: "petit-tresor",
};

const envFlag = import.meta.env.VITE_EN_CONSTRUCTION as string | undefined;
const flag = envFlag === "true" ? true : envFlag === "false" ? false : config.enConstruction;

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

/** true = afficher la page « en construction » (flag activé et pas d'aperçu parents sur cet appareil). */
export const enConstruction = flag && !apercu();
