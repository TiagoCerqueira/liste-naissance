import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { reservedGifts } from "../functions/reserved-gifts/resource";
import { adminList } from "../functions/admin-list/resource";
import { adminCancel } from "../functions/admin-cancel/resource";
import { submitProno } from "../functions/submit-prono/resource";
import { adminPronos } from "../functions/admin-pronos/resource";
import { listGifts } from "../functions/list-gifts/resource";
import { adminGifts } from "../functions/admin-gifts/resource";
import { siteSettings } from "../functions/site-settings/resource";
import { adminSettings } from "../functions/admin-settings/resource";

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

  // Quiz de pronostics (table dédiée, définie dans backend.ts, jamais lisible par les invités).
  submitProno: a
    .mutation()
    .arguments({
      firstName: a.string().required(),
      lastName: a.string().required(),
      answers: a.string().required(),
      website: a.string(),
      elapsedMs: a.integer().required(),
    })
    .returns(a.boolean())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(submitProno)),

  adminPronos: a
    .mutation()
    .arguments({ code: a.string().required(), deleteId: a.string() })
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(adminPronos)),

  // Cadeaux (table dédiée, définie dans backend.ts) : lecture publique, gestion depuis l'espace parents.
  listGifts: a
    .query()
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(listGifts)),

  adminGifts: a
    .mutation()
    .arguments({ code: a.string().required(), action: a.string().required(), payload: a.string() })
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(adminGifts)),

  // Réglages du site (ex. « en construction ») : lecture publique, modification depuis l'espace parents.
  siteSettings: a
    .query()
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(siteSettings)),

  adminSettings: a
    .mutation()
    .arguments({ code: a.string().required(), payload: a.string() })
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(adminSettings)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: { expiresInDays: 365 },
  },
});
