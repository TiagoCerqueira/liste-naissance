import { a, defineData, type ClientSchema } from "@aws-amplify/backend";

/**
 * Une « Offrande » = un invité qui réserve un cadeau ou promet une participation.
 * Les invités (clé API publique) peuvent seulement lire et créer.
 * Pour annuler une réservation : console AWS Amplify > Data > Data manager.
 */
const schema = a.schema({
  Offrande: a
    .model({
      giftId: a.string().required(),
      kind: a.enum(["reservation", "participation"]),
      name: a.string().required(),
      message: a.string(),
      amount: a.float(),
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
