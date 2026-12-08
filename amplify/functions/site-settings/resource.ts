import { defineFunction } from "@aws-amplify/backend";

export const siteSettings = defineFunction({
  name: "site-settings",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
