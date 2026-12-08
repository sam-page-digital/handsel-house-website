import { defineArrayMember, defineField, defineType } from "sanity";

const THEMES = [
  { title: "Rescued materials", value: "rescued" },
  { title: "Social enterprise", value: "social" },
  { title: "For the home", value: "home" },
  { title: "To wear", value: "to-wear" },
  { title: "Used every day", value: "everyday" },
  { title: "Made by one pair of hands", value: "craft" },
  { title: "Heritage making", value: "heritage" },
  { title: "Gives back", value: "gives-back" },
  { title: "To share", value: "to-share" },
];

const paragraphs = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [defineArrayMember({ type: "text", rows: 4 })],
  });

const labelValue = defineArrayMember({
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "value", type: "text", rows: 2, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "value" } },
});

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  groups: [
    { name: "story", title: "Story", default: true },
    { name: "details", title: "Details and provenance" },
    { name: "trust", title: "Facts and FAQs" },
    { name: "shopify", title: "Shopify" },
  ],
  fields: [
    defineField({ name: "store", type: "shopifyProduct", group: "shopify" }),
    defineField({
      name: "maker",
      type: "reference",
      to: [{ type: "maker" }],
      group: "story",
    }),
    defineField({
      name: "headline",
      type: "string",
      group: "story",
      description: "One line, no full stop. Shown on cards and as the story heading.",
    }),
    defineField({
      name: "sub",
      title: "Sub-heading",
      type: "text",
      rows: 2,
      group: "story",
      description: "One or two sentences under the product name.",
    }),
    defineField({
      name: "intro",
      title: "In short",
      type: "text",
      rows: 3,
      group: "story",
      description: "Its first sentence also opens the handwritten note in the box.",
    }),
    defineField({
      name: "themes",
      type: "array",
      group: "story",
      of: [defineArrayMember({ type: "string" })],
      options: { list: THEMES, layout: "grid" },
    }),
    defineField({
      name: "featureBenefits",
      title: "Why you'll love it",
      type: "array",
      group: "story",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "feature", type: "string", validation: (r) => r.required() }),
            defineField({ name: "benefit", type: "text", rows: 2, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "feature", subtitle: "benefit" } },
        }),
      ],
    }),
    { ...paragraphs("story", "The story"), group: "story" },
    defineField({
      name: "why",
      title: "Why Handsel House stocks this",
      type: "text",
      rows: 4,
      group: "story",
      description: "Signed by Sam on the page.",
    }),
    defineField({ name: "livingWithIt", title: "Living with it", type: "text", rows: 3, group: "details" }),
    defineField({ name: "specs", title: "Key details", type: "array", of: [labelValue], group: "details" }),
    defineField({
      name: "provenance",
      title: "Where it comes from",
      type: "array",
      of: [labelValue],
      group: "details",
      description: "Leave gaps honest: start a label with 'Not' (e.g. 'Not yet confirmed') to show it greyed.",
    }),
    defineField({
      name: "credentials",
      title: "Facts, with their source",
      type: "array",
      group: "trust",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "claim", type: "string", validation: (r) => r.required() }),
            defineField({ name: "source", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "claim", subtitle: "source" } },
        }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "Questions",
      type: "array",
      group: "trust",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "question", type: "string", validation: (r) => r.required() }),
            defineField({ name: "answer", type: "text", rows: 3, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "question" } },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "store.title",
      maker: "maker.name",
      status: "store.status",
      deleted: "store.isDeleted",
      image: "store.previewImageUrl",
    },
    prepare({ title, maker, status, deleted }) {
      const flags = [maker, status && status !== "active" ? status : null, deleted ? "deleted in Shopify" : null];
      return { title: title ?? "Untitled product", subtitle: flags.filter(Boolean).join(" · ") };
    },
  },
});

export const productVariant = defineType({
  name: "productVariant",
  title: "Product variant",
  type: "document",
  fields: [defineField({ name: "store", type: "shopifyProductVariant" })],
  preview: { select: { title: "store.title", subtitle: "store.sku" } },
});
