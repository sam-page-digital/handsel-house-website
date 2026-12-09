import { defineArrayMember, defineField, defineType } from "sanity";

export const maker = defineType({
  name: "maker",
  title: "Maker",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" } }),
    defineField({ name: "place", type: "string", description: "Where they make, e.g. Kent" }),
    defineField({ name: "url", title: "Website", type: "url" }),
    defineField({
      name: "bio",
      title: "Short bio",
      type: "text",
      rows: 3,
      description: "Shown on The makers page.",
    }),
    defineField({
      name: "photo",
      title: "Photo of the people or the story",
      type: "image",
      options: { hotspot: true },
      description: "The makers at work, their workshop or the material. Shown beside their story.",
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({ name: "photoCredit", title: "Photo credit", type: "string" }),
    defineField({
      name: "story",
      title: "The maker's story",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      description: "Shown on each of their product pages. The first sentence goes on the note in the box.",
    }),
  ],
  preview: { select: { title: "name", subtitle: "place", media: "photo" } },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "bio", type: "array", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    defineField({ name: "order", type: "number", initialValue: 10 }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});
