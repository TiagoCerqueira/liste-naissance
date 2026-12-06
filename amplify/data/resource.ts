import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { reservedGifts } from "../functions/reserved-gifts/resource";
import { adminList } from "../functions/admin-list/resource";
import { adminCancel } from "../functions/admin-cancel/resource";

/**
 * Une « Reservation » = un invité qui réserve un cadeau. Une seule réservation par cadeau
 * (giftId est la clé : une deuxième réservation du même cadeau est refusée).
 *
 * - API publique (clé API) : créer une réservation, et savoir quels cadeaux sont pris
 *   (reservedGifts ne renvoie que les identifiants, jamais les noms).
 * - API admin (code vérifié côté serveur) : adminList(code) renvoie noms et petits mots,
 *   adminCancel(code, giftId) annule une réservation (le cadeau redevient disponible).
 */
const schema = a.schema({
  Reservation: a
    .model({
      giftId: a.string().required(),
      name: a.string().required(),
      message: a.string(),
    })
    .identifier(["giftId"])
    .authorization((allow) => [allow.publicApiKey().to(["create"])]),

  ReservationAdmin: a.customType({
    giftId: a.string().required(),
    name: a.string().required(),
    message: a.string(),
    createdAt: a.string(),
  }),

  reservedGifts: a
    .query()
    .returns(a.string().array())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(reservedGifts)),

  adminList: a
    .query()
    .arguments({ code: a.string().required() })
    .returns(a.ref("ReservationAdmin").array())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(adminList)),

  adminCancel: a
    .mutation()
    .arguments({ code: a.string().required(), giftId: a.string().required() })
    .returns(a.boolean())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(adminCancel)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: { expiresInDays: 365 },
  },
});
