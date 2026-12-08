import { defineFunction } from "@aws-amplify/backend";

export const adminSettings = defineFunction({
  name: "admin-settings",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
