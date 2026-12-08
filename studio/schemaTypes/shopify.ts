import { defineField, defineType } from "sanity";

/**
 * Read-only Shopify data written by Sanity Connect. Field names follow the
 * Sanity Connect payload; editors never change these.
 */
const money = defineType({
  name: "shopifyPriceRange",
  title: "Price range",
  type: "object",
  fields: [
    defineField({ name: "minVariantPrice", type: "number" }),
    defineField({ name: "maxVariantPrice", type: "number" }),
  ],
});

const option = defineType({
  name: "shopifyOption",
  title: "Option",
  type: "object",
  fields: [
    defineField({ name: "name", type: "string" }),
    defineField({ name: "values", type: "array", of: [{ type: "string" }] }),
  ],
});

export const shopifyProduct = defineType({
  name: "shopifyProduct",
  title: "Shopify",
  type: "object",
  readOnly: true,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "slug", type: "slug" }),
    defineField({ name: "status", type: "string" }),
    defineField({ name: "vendor", type: "string" }),
    defineField({ name: "productType", type: "string" }),
    defineField({ name: "tags", type: "string" }),
    defineField({ name: "previewImageUrl", type: "string" }),
    defineField({ name: "priceRange", type: "shopifyPriceRange" }),
    defineField({ name: "options", type: "array", of: [{ type: "shopifyOption" }] }),
    defineField({
      name: "variants",
      type: "array",
      of: [{ type: "reference", to: [{ type: "productVariant" }], weak: true }],
    }),
    defineField({ name: "descriptionHtml", type: "text" }),
    defineField({ name: "id", type: "number" }),
    defineField({ name: "gid", type: "string" }),
    defineField({ name: "isDeleted", type: "boolean" }),
    defineField({ name: "createdAt", type: "string" }),
  ],
});

export const shopifyProductVariant = defineType({
  name: "shopifyProductVariant",
  title: "Shopify",
  type: "object",
  readOnly: true,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "sku", type: "string" }),
    defineField({ name: "price", type: "number" }),
    defineField({ name: "compareAtPrice", type: "number" }),
    defineField({ name: "inventory", type: "object", fields: [
      defineField({ name: "isAvailable", type: "boolean" }),
      defineField({ name: "management", type: "string" }),
      defineField({ name: "policy", type: "string" }),
    ] }),
    defineField({ name: "option1", type: "string" }),
    defineField({ name: "option2", type: "string" }),
    defineField({ name: "option3", type: "string" }),
    defineField({ name: "previewImageUrl", type: "string" }),
    defineField({ name: "productId", type: "number" }),
    defineField({ name: "productGid", type: "string" }),
    defineField({ name: "id", type: "number" }),
    defineField({ name: "gid", type: "string" }),
    defineField({ name: "status", type: "string" }),
    defineField({ name: "isDeleted", type: "boolean" }),
    defineField({ name: "createdAt", type: "string" }),
  ],
});

export const shopifyTypes = [money, option, shopifyProduct, shopifyProductVariant];
