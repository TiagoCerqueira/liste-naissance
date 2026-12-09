# Mettre le site en ligne (≈ 15 minutes)

## 1. Créer l'app Amplify
1. Ouvrez https://console.aws.amazon.com/amplify/ (région **Europe (Paris) eu-west-3** en haut à droite).
2. **Créer une application** > **GitHub** > autorisez AWS Amplify sur le dépôt `TiagoCerqueira/liste-naissance`.
3. Choisissez le dépôt et la branche `main`.
4. Amplify détecte `amplify.yml` (Amplify Gen 2). Laissez **« Créer et utiliser un nouveau rôle de service »**.
5. **Enregistrer et déployer**. Le premier déploiement prend 5 à 10 minutes.
6. Ouvrez l'adresse `https://main.xxxxxx.amplifyapp.com` et faites une réservation test
   (supprimez-la ensuite dans **Data > Data manager**).

## 2. Brancher le domaine
1. Dans l'app : **Hébergement > Domaines personnalisés > Ajouter un domaine** > `sophie-tiago.fr`.
2. Configurez seulement le sous-domaine `bebe` (→ `bebe.sophie-tiago.fr`) et décochez la racine et `www`,
   comme `mariage.sophie-tiago.fr` pour le site du mariage. Ne touchez pas à l'enregistrement `mariage`.
3. Amplify affiche 2 enregistrements DNS. Chez votre registrar (OVH, Gandi, …) > zone DNS de `sophie-tiago.fr`, ajoutez :
   - **Vérification SSL** : type `CNAME`, nom `_xxxxxxxx` (sans `.sophie-tiago.fr` si le registrar l'ajoute tout seul),
     cible `_yyyyyyyy.xxxxx.acm-validations.aws.`
   - **Le site** : type `CNAME`, nom `bebe`, cible `dxxxxxxxxxxxx.cloudfront.net.`
4. Attendez le statut **Disponible** (de 15 minutes à quelques heures).

## Coût
Pour un site de cette taille (quelques centaines de visites), Amplify Hosting + AppSync + DynamoDB
reste dans l'offre gratuite / les crédits AWS des nouveaux comptes, puis coûte quelques centimes par mois au plus.
Astuce : créez une alerte de budget à 1 € dans **Billing > Budgets**.

## Sauvegarde des données

- **E-mail automatique** (fonction `backup-email`) : chaque matin vers 8 h, si quelque chose a changé
  (et au moins une fois par semaine), un e-mail part avec un fichier `sauvegarde-AAAA-MM-JJ.json`
  (cadeaux, réservations, pronostics, réglages). L'adresse se règle dans la console Amplify :
  *Hosting > Environment variables* → `BACKUP_EMAIL`, puis redéployer. Au premier passage, AWS envoie
  un e-mail de confirmation à cette adresse : cliquer sur le lien. L'expéditeur devient
  `sauvegarde@sophie-tiago.fr` une fois le domaine validé par SES (DKIM posé automatiquement dans Route 53).
- **Restauration à un instant précis** (PITR DynamoDB, 35 jours) sur les 4 tables : console DynamoDB >
  table > *Backups* > *Restore to point in time* (crée une nouvelle table).
- Coût estimé : quelques centimes par an (données de quelques Ko).
