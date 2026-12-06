import { defineFunction } from "@aws-amplify/backend";

export const adminCancel = defineFunction({
  name: "admin-cancel",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
