import { defineBackend } from "@aws-amplify/backend";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import { RemovalPolicy } from "aws-cdk-lib";
import { data } from "./data/resource";
import { reservedGifts } from "./functions/reserved-gifts/resource";
import { adminList } from "./functions/admin-list/resource";
import { adminCancel } from "./functions/admin-cancel/resource";
import { submitProno } from "./functions/submit-prono/resource";
import { adminPronos } from "./functions/admin-pronos/resource";
import { listGifts } from "./functions/list-gifts/resource";
import { adminGifts } from "./functions/admin-gifts/resource";
import { siteSettings } from "./functions/site-settings/resource";
import { adminSettings } from "./functions/admin-settings/resource";
import { backupEmail } from "./functions/backup-email/resource";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";

const backend = defineBackend({
  data, reservedGifts, adminList, adminCancel, submitProno, adminPronos, listGifts, adminGifts, siteSettings, adminSettings, backupEmail,
});

// Les fonctions accèdent directement à la table des réservations (admin-cancel peut supprimer).
const table = backend.data.resources.tables["Reservation"];
for (const fn of [backend.reservedGifts, backend.adminList]) {
  table.grantReadData(fn.resources.lambda);
  fn.addEnvironment("TABLE_NAME", table.tableName);
}
table.grantReadWriteData(backend.adminCancel.resources.lambda);
backend.adminCancel.addEnvironment("TABLE_NAME", table.tableName);

// Table des pronostics : accessible uniquement par les fonctions (jamais par la clé API publique).
const pronos = new Table(backend.data.stack, "Pronostics", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
  pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
});
pronos.grantWriteData(backend.submitProno.resources.lambda);
pronos.grantReadWriteData(backend.adminPronos.resources.lambda);
for (const fn of [backend.submitProno, backend.adminPronos]) fn.addEnvironment("PRONOS_TABLE", pronos.tableName);

// Table des cadeaux : lecture publique via list-gifts, écriture via admin-gifts (code parents).
const giftsTable = new Table(backend.data.stack, "Cadeaux", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
  pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
});
giftsTable.grantReadData(backend.listGifts.resources.lambda);
giftsTable.grantReadWriteData(backend.adminGifts.resources.lambda);
for (const fn of [backend.listGifts, backend.adminGifts]) fn.addEnvironment("GIFTS_TABLE", giftsTable.tableName);
// admin-gifts traduit aussi les cadeaux en portugais (Amazon Translate).
backend.adminGifts.resources.lambda.addToRolePolicy(new PolicyStatement({ actions: ["translate:TranslateText"], resources: ["*"] }));

// Table des réglages du site (« en construction »…) : lecture publique, écriture avec le code parents.
const settingsTable = new Table(backend.data.stack, "Reglages", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
  pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
});
settingsTable.grantReadData(backend.siteSettings.resources.lambda);
settingsTable.grantReadWriteData(backend.adminSettings.resources.lambda);
for (const fn of [backend.siteSettings, backend.adminSettings]) fn.addEnvironment("SETTINGS_TABLE", settingsTable.tableName);

// ---------------------------------------------------------------------------
// Redondance des données
// 1) Restauration à n'importe quel moment des 35 derniers jours (PITR DynamoDB) sur les 4 tables.
backend.data.resources.cfnResources.amplifyDynamoDbTables["Reservation"].pointInTimeRecoveryEnabled = true;

// 2) Sauvegarde par e-mail (fonction planifiée backup-email). L'adresse n'est pas dans le code
//    (repo public) : variable d'environnement BACKUP_EMAIL dans la console Amplify.
const backup = backend.backupEmail;
table.grantReadData(backup.resources.lambda);
pronos.grantReadData(backup.resources.lambda);
giftsTable.grantReadData(backup.resources.lambda);
settingsTable.grantReadWriteData(backup.resources.lambda);
backup.addEnvironment("TABLE_NAME", table.tableName);
backup.addEnvironment("PRONOS_TABLE", pronos.tableName);
backup.addEnvironment("GIFTS_TABLE", giftsTable.tableName);
backup.addEnvironment("SETTINGS_TABLE", settingsTable.tableName);
backup.addEnvironment("BACKUP_EMAIL", process.env.BACKUP_EMAIL ?? "");
backup.addEnvironment("BACKUP_DOMAIN", "sophie-tiago.fr");
backup.addEnvironment("BACKUP_ZONE_ID", "Z08628001OSJE190L8VO");
backup.resources.lambda.addToRolePolicy(new PolicyStatement({
  actions: ["ses:SendEmail", "ses:SendRawEmail", "ses:GetEmailIdentity", "ses:CreateEmailIdentity"],
  resources: ["*"],
}));
backup.resources.lambda.addToRolePolicy(new PolicyStatement({
  actions: ["route53:ChangeResourceRecordSets"],
  resources: ["arn:aws:route53:::hostedzone/Z08628001OSJE190L8VO"],
}));
