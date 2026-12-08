import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: { projectId: "l0qlmmka", dataset: "production" },
  studioHost: "handsel-house",
  deployment: { autoUpdates: true },
});
