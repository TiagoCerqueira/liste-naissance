import { defineBackend } from "@aws-amplify/backend";
import { AttributeType, BillingMode, StreamViewType, Table } from "aws-cdk-lib/aws-dynamodb";
import { RemovalPolicy, Stack } from "aws-cdk-lib";
import { Effect, Policy, PolicyStatement } from "aws-cdk-lib/aws-iam";
import { DynamoEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { EventSourceMapping, FilterCriteria, FilterRule, StartingPosition } from "aws-cdk-lib/aws-lambda";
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
import { notify } from "./functions/notify/resource";

const backend = defineBackend({
  data, reservedGifts, adminList, adminCancel, submitProno, adminPronos, listGifts, adminGifts, siteSettings, adminSettings, notify,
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
  stream: StreamViewType.NEW_IMAGE, // pour la notification « nouveau pronostic »
});
pronos.grantWriteData(backend.submitProno.resources.lambda);
pronos.grantReadWriteData(backend.adminPronos.resources.lambda);
for (const fn of [backend.submitProno, backend.adminPronos]) fn.addEnvironment("PRONOS_TABLE", pronos.tableName);

// Table des cadeaux : lecture publique via list-gifts, écriture via admin-gifts (code parents).
const giftsTable = new Table(backend.data.stack, "Cadeaux", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
});
giftsTable.grantReadData(backend.listGifts.resources.lambda);
giftsTable.grantReadWriteData(backend.adminGifts.resources.lambda);
for (const fn of [backend.listGifts, backend.adminGifts]) fn.addEnvironment("GIFTS_TABLE", giftsTable.tableName);

// Table des réglages du site (« en construction »…) : lecture publique, écriture avec le code parents.
const settingsTable = new Table(backend.data.stack, "Reglages", {
  partitionKey: { name: "id", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
});
settingsTable.grantReadData(backend.siteSettings.resources.lambda);
settingsTable.grantReadWriteData(backend.adminSettings.resources.lambda);
for (const fn of [backend.siteSettings, backend.adminSettings]) fn.addEnvironment("SETTINGS_TABLE", settingsTable.tableName);

// Notifications téléphone (ntfy) : la fonction notify écoute les nouvelles réservations et les
// nouveaux pronostics via les flux DynamoDB. Elle tourne à part, après coup : l'invité n'attend
// jamais l'envoi et un échec n'annule rien.
const notifyFn = backend.notify.resources.lambda;
settingsTable.grantReadData(notifyFn);
giftsTable.grantReadData(notifyFn);
backend.notify.addEnvironment("SETTINGS_TABLE", settingsTable.tableName);
backend.notify.addEnvironment("GIFTS_TABLE", giftsTable.tableName);

const onlyInserts = [FilterCriteria.filter({ eventName: FilterRule.isEqual("INSERT") })];
const streamPolicy = new Policy(Stack.of(table), "NotifyStreamPolicy", {
  statements: [
    new PolicyStatement({
      effect: Effect.ALLOW,
      actions: ["dynamodb:DescribeStream", "dynamodb:GetRecords", "dynamodb:GetShardIterator", "dynamodb:ListStreams"],
      resources: ["*"],
    }),
  ],
});
notifyFn.role?.attachInlinePolicy(streamPolicy);
new EventSourceMapping(Stack.of(table), "NotifyReservationStream", {
  target: notifyFn,
  eventSourceArn: table.tableStreamArn,
  startingPosition: StartingPosition.LATEST,
  filters: onlyInserts,
  retryAttempts: 1,
}).node.addDependency(streamPolicy);

notifyFn.addEventSource(
  new DynamoEventSource(pronos, { startingPosition: StartingPosition.LATEST, filters: onlyInserts, retryAttempts: 1 }),
);
