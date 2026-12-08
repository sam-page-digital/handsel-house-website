import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

export default defineConfig({
  name: "default",
  title: "Handsel House",
  projectId: "l0qlmmka",
  dataset: "production",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
  document: {
    // Products and variants are created by Sanity Connect from Shopify, never by hand.
    newDocumentOptions: (prev) =>
      prev.filter((item) => !["product", "productVariant"].includes(item.templateId)),
    actions: (prev, { schemaType }) =>
      ["product", "productVariant"].includes(schemaType)
        ? prev.filter(({ action }) => action !== "duplicate" && action !== "delete")
        : prev,
  },
});
