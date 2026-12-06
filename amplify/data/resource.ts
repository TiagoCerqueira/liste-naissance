import { a, defineData, type ClientSchema } from "@aws-amplify/backend";

/**
 * Une « Offrande » = un invité qui réserve un cadeau.
 * Les invités (clé API publique) peuvent seulement lire et créer.
 * Pour annuler une réservation : console AWS Amplify > Data > Data manager.
 */
const schema = a.schema({
  Offrande: a
    .model({
      giftId: a.string().required(),
      name: a.string().required(),
      message: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey().to(["create", "read"])]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: { expiresInDays: 365 },
  },
});
