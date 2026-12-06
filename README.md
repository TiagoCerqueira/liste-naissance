# Liste de naissance · Sophie & Tiago

Site de liste de naissance (Vite + React + Tailwind), hébergé sur **AWS Amplify Gen 2**.
Charte graphique reprise du site de mariage (or `#E1B776`, crème `#fefaf2`, taupe `#AA9A93`, polices Parisienne et Mokoko).

## Modifier le contenu

- **Cadeaux** : `src/gifts.ts` (titre, prix, lien, image, `shared: true` pour un cadeau à plusieurs).
- **Réglages** : `src/config.ts` (date prévue, liens Lydia / PayPal / IBAN pour les participations).

Poussez sur GitHub : Amplify redéploie automatiquement.

## Fonctionnement

- Les invités **réservent** un cadeau (nom + petit mot) puis l'achètent eux-mêmes chez le marchand.
- Pour les gros cadeaux (`shared: true`), ils **promettent un montant** ; une barre montre la progression.
- Vue des parents : `https://<domaine>/#admin` (qui offre quoi, montants, petits mots).
- Annuler une réservation : console AWS > Amplify > l'app > **Data** > *Data manager* > supprimer la ligne.
- Les données sont dans DynamoDB via AppSync (clé API publique en lecture + création seulement, valable 365 jours).

## Développement local

```bash
npm install
npm run dev        # mode démo : réservations stockées dans le navigateur
npx ampx sandbox   # (optionnel) backend AWS perso, génère amplify_outputs.json
```

## Déploiement

`amplify.yml` déploie le backend (`ampx pipeline-deploy`) puis construit le front (`dist/`).
Il suffit de connecter le dépôt dans la console AWS Amplify.
