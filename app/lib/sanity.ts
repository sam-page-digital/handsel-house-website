import { createClient, type SanityClient } from "@sanity/client";

import type { Env } from "~/lib/env";

/** Sanity project created for Handsel House on 8 Dec 2026. Env vars override these. */
const DEFAULT_PROJECT_ID = "l0qlmmka";
const DEFAULT_DATASET = "production";
const API_VERSION = "2026-10-01";

const clients = new Map<string, SanityClient>();

export function getSanityClient(env: Env): SanityClient {
  const projectId = env.PUBLIC_SANITY_PROJECT_ID || DEFAULT_PROJECT_ID;
  const dataset = env.PUBLIC_SANITY_DATASET || DEFAULT_DATASET;
  const token = env.PRIVATE_SANITY_API_TOKEN || undefined;
  const key = `${projectId}:${dataset}:${token ? "t" : "p"}`;
  let client = clients.get(key);
  if (!client) {
    client = createClient({
      projectId,
      dataset,
      apiVersion: API_VERSION,
      useCdn: !token,
      token,
      perspective: "published",
    });
    clients.set(key, client);
  }
  return client;
}

/**
 * Fetch from Sanity without ever breaking the page: content is an enrichment
 * of the Shopify data, so on any failure we log and return the fallback.
 */
export async function sanityFetch<T>(
  env: Env,
  query: string,
  params: Record<string, unknown>,
  fallback: T,
): Promise<T> {
  try {
    const result = await getSanityClient(env).fetch<T | null>(query, params);
    return result ?? fallback;
  } catch (error) {
    console.error("Sanity fetch failed", error);
    return fallback;
  }
}

/* ---------- Content shapes (mirror studio/schemaTypes) ---------- */

export type Pair = { _key?: string; label: string; value: string };

export type Maker = {
  _id: string;
  name: string;
  slug?: string;
  place?: string;
  url?: string;
  bio?: string;
  story?: string[];
  photo?: string;
  photoAlt?: string;
  photoCredit?: string;
};

export type ProductStory = {
  handle: string;
  maker?: Maker | null;
  headline?: string;
  sub?: string;
  intro?: string;
  themes?: string[];
  featureBenefits?: Array<{ _key?: string; feature: string; benefit: string }>;
  story?: string[];
  livingWithIt?: string;
  specs?: Pair[];
  provenance?: Pair[];
  why?: string;
  credentials?: Array<{ _key?: string; claim: string; source: string }>;
  faqs?: Array<{ _key?: string; question: string; answer: string }>;
};

export type ProductSummary = Pick<ProductStory, "handle" | "headline" | "themes" | "intro" | "why"> & {
  maker?: string;
  place?: string;
};

const NOT_DRAFT = `!(_id in path("drafts.**"))`;

export const PRODUCT_STORY_QUERY = `*[_type == "product" && store.slug.current == $handle && ${NOT_DRAFT}][0]{
  "handle": store.slug.current,
  headline, sub, intro, themes, featureBenefits, story, livingWithIt, specs, provenance, why, credentials, faqs,
  maker->{_id, name, "slug": slug.current, place, url, bio, story, "photo": photo.asset->url, "photoAlt": photo.alt, photoCredit}
}`;

export const PRODUCT_SUMMARIES_QUERY = `*[_type == "product" && store.slug.current in $handles && ${NOT_DRAFT}]{
  "handle": store.slug.current, headline, themes, intro, why, "maker": maker->name, "place": maker->place
}`;

export const MAKERS_QUERY = `*[_type == "maker" && ${NOT_DRAFT}] | order(name asc){
  _id, name, "slug": slug.current, place, url, bio, "photo": photo.asset->url, "photoAlt": photo.alt,
  "products": *[_type == "product" && references(^._id) && ${NOT_DRAFT}]{ "handle": store.slug.current, "title": store.title }
}`;

export const MAKER_QUERY = `*[_type == "maker" && slug.current == $slug && ${NOT_DRAFT}][0]{
  _id, name, "slug": slug.current, place, url, bio, story,
  "photo": photo.asset->url, "photoAlt": photo.alt, photoCredit,
  "handles": *[_type == "product" && references(^._id) && ${NOT_DRAFT}].store.slug.current
}`;

export const TEAM_QUERY = `*[_type == "teamMember" && ${NOT_DRAFT}] | order(order asc){
  _id, name, role, bio, signOff, "photo": photo.asset->url
}`;

export async function getProductSummaries(env: Env, handles: string[]) {
  if (!handles.length) return {} as Record<string, ProductSummary>;
  const rows = await sanityFetch<ProductSummary[]>(env, PRODUCT_SUMMARIES_QUERY, { handles }, []);
  return Object.fromEntries(rows.map((row) => [row.handle, row]));
}
