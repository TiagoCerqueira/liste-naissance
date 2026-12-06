import { defineBackend } from "@aws-amplify/backend";
import { data } from "./data/resource";
import { reservedGifts } from "./functions/reserved-gifts/resource";
import { adminList } from "./functions/admin-list/resource";
import { adminCancel } from "./functions/admin-cancel/resource";

const backend = defineBackend({ data, reservedGifts, adminList, adminCancel });

// Les fonctions accèdent directement à la table des réservations (admin-cancel peut supprimer).
const table = backend.data.resources.tables["Reservation"];
for (const fn of [backend.reservedGifts, backend.adminList]) {
  table.grantReadData(fn.resources.lambda);
  fn.addEnvironment("TABLE_NAME", table.tableName);
}
table.grantReadWriteData(backend.adminCancel.resources.lambda);
backend.adminCancel.addEnvironment("TABLE_NAME", table.tableName);
