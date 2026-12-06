import { defineFunction } from "@aws-amplify/backend";

export const adminList = defineFunction({
  name: "admin-list",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
