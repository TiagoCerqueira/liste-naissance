import { defineFunction } from "@aws-amplify/backend";

export const adminPronos = defineFunction({
  name: "admin-pronos",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
