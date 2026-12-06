import { defineFunction } from "@aws-amplify/backend";

export const listGifts = defineFunction({
  name: "list-gifts",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
