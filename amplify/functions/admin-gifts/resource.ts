import { defineFunction } from "@aws-amplify/backend";

export const adminGifts = defineFunction({
  name: "admin-gifts",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 20,
});
