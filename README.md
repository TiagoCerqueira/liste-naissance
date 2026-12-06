# Liste de naissance · Sophie & Tiago

Site de liste de naissance (Vite + React + Tailwind), hébergé sur **AWS Amplify Gen 2**.
Charte graphique reprise du site de mariage (or `#E1B776`, crème `#fefaf2`, taupe `#AA9A93`, polices Parisienne et Mokoko).

## Modifier le contenu

- **Cadeaux** : `src/gifts.ts` (titre, prix, lien, image).
- **Réglages** : `src/config.ts` (date prévue pour le compte à rebours).

Poussez sur GitHub : Amplify redéploie automatiquement.

## Fonctionnement

- Les invités **réservent** un cadeau (nom + petit mot) puis l'achètent eux-mêmes chez le marchand.
- Vue des parents : `https://<domaine>/la-famille` (page servie par `dist/la-famille/index.html`, copiée au build), protégée par un code vérifié côté serveur (fonction `admin-list`). Pour changer le code : remplacer `CODE_HASH` dans `amplify/functions/shared/code.ts` par `echo -n NOUVEAUCODE | shasum -a 256`.
- Annuler une réservation : bouton « Annuler » dans l'espace parents (fonction `admin-cancel`, code vérifié côté serveur).
- Données dans DynamoDB via AppSync. API publique (clé API, 365 jours) : créer une réservation (une seule par cadeau, imposé par la base) et `reservedGifts` qui ne renvoie que les identifiants des cadeaux pris. API admin : `adminList(code)`.

## Développement local

```bash
npm install
npm run dev        # mode démo : réservations stockées dans le navigateur
npx ampx sandbox   # (optionnel) backend AWS perso, génère amplify_outputs.json
```

## Déploiement

`amplify.yml` déploie le backend (`ampx pipeline-deploy`) puis construit le front (`dist/`).
Il suffit de connecter le dépôt dans la console AWS Amplify.
