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

const backend = defineBackend({ data, reservedGifts, adminList, adminCancel, submitProno, adminPronos, listGifts, adminGifts });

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
