import { defineFunction } from "@aws-amplify/backend";

export const notify = defineFunction({
  name: "notify",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 15,
});
