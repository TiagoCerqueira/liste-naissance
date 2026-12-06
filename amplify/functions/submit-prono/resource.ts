import { defineFunction } from "@aws-amplify/backend";

export const submitProno = defineFunction({
  name: "submit-prono",
  entry: "./handler.ts",
  resourceGroupName: "data",
  timeoutSeconds: 10,
});
