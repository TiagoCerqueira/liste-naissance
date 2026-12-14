# Liste de naissance · Sophie & Tiago

Site de liste de naissance (Vite + React + Tailwind), hébergé sur **AWS Amplify Gen 2**.
Charte graphique reprise du site de mariage (or `#E1B776`, crème `#fefaf2`, taupe `#AA9A93`, polices Parisienne et Mokoko).

## Modifier le contenu

- **Cadeaux** : depuis l'espace parents `/la-famille` (ajouter, modifier, supprimer, réordonner ; « Remplir depuis le lien » récupère titre, image et prix). Ils sont stockés dans la table DynamoDB `Cadeaux`. `src/gifts.ts` ne sert plus que de liste de départ (importée automatiquement au premier passage dans l'espace parents, avec les mêmes identifiants).
- **Réglages** : `src/config.ts` (date prévue pour le compte à rebours).

Poussez sur GitHub : Amplify redéploie automatiquement.

## Fonctionnement

- Les invités **réservent** un cadeau (nom + petit mot) puis l'achètent eux-mêmes chez le marchand.
- Vue des parents : `https://<domaine>/la-famille`, en pages : accueil, `/reservations`, `/cadeaux`, `/pronostics` (+ `/prenoms`, `/mots`, `/reponses`), `/reglages` (chaque page est copiée dans `dist/la-famille/…/index.html` au build), protégée par un code vérifié côté serveur (fonction `admin-list`). Pour changer le code : remplacer `CODE_HASH` dans `amplify/functions/shared/code.ts` par `echo -n NOUVEAUCODE | shasum -a 256`.
- Annuler une réservation : bouton « Annuler » dans l'espace parents (fonction `admin-cancel`, code vérifié côté serveur).
- Données dans DynamoDB via AppSync. API publique (clé API, 365 jours) : créer une réservation (une seule par cadeau, imposé par la base) et `reservedGifts` qui ne renvoie que les identifiants des cadeaux pris. API admin : `adminList(code)`.

## Langues

- Français et portugais (bouton FR / PT en haut à droite, ou lien avec `?lang=pt`, ex. `https://<domaine>/pronostics?lang=pt`).
- Textes de l'interface : `src/i18n.ts`. Cadeaux : champ `pt` dans `src/gifts.ts`. Pronostics : `labelPt` dans `pronos-questions.ts`.
- L'espace parents reste en français.

## Pronostics

- Page d'annonce sans la liste, avec seulement le quiz : `https://<domaine>/pronostics`.
- Bouton « Faire mon pronostic » sur l'accueil : prénom, nom, fille ou garçon, poids (kg) et taille (cm).
- Ajouter une question : `amplify/functions/shared/pronos-questions.ts` (partagé par le site et le serveur).
- Anti-robot côté serveur (`submit-prono`) : champ piège invisible + au moins 3 secondes de remplissage.
- Les réponses sont dans une table DynamoDB dédiée, lisible uniquement via l'espace parents (`admin-pronos`, avec le code), où l'on peut aussi supprimer un pronostic.

## Développement local

```bash
npm install
npm run dev        # mode démo : réservations stockées dans le navigateur
npx ampx sandbox   # (optionnel) backend AWS perso, génère amplify_outputs.json
```

## Déploiement

`amplify.yml` déploie le backend (`ampx pipeline-deploy`) puis construit le front (`dist/`).
Il suffit de connecter le dépôt dans la console AWS Amplify.
