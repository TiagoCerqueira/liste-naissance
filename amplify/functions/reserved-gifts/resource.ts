import { defineFunction } from "@aws-amplify/backend";

export const reservedGifts = defineFunction({
  name: "reserved-gifts",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
