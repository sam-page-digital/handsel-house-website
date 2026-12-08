import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Handsel House")
    .items([
      S.documentTypeListItem("product").title("Products (from Shopify)"),
      S.documentTypeListItem("maker").title("Makers"),
      S.documentTypeListItem("teamMember").title("Team"),
      S.divider(),
      S.documentTypeListItem("productVariant").title("Variants (from Shopify)"),
    ]);
