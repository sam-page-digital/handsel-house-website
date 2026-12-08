import { gql, type StorefrontApi } from "@shopify/hydrogen";

import { PRODUCT_CARD_FRAGMENT } from "~/components/ProductCard";
import { GIFT_WRAP_HANDLE } from "~/content/site";
import type { Env } from "~/lib/env";
import { getProductSummaries, type ProductSummary } from "~/lib/sanity";
import type { RequestStorefrontClient } from "~/lib/storefront";

export const GIFTS_QUERY = gql(
  `
    query Gifts($first: Int!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      products(first: $first, sortKey: TITLE) {
        nodes {
          ...ProductCard
          vendor
          tags
        }
      }
    }
  `,
  [PRODUCT_CARD_FRAGMENT],
);

export type Gift = StorefrontApi.ResultOf<typeof GIFTS_QUERY>["products"]["nodes"][number];

/** Every giftable product (the gift wrap add-on excluded), with its Sanity summary. */
export async function loadGifts(
  storefrontClient: RequestStorefrontClient,
  env: Env,
  first = 50,
): Promise<{ gifts: Gift[]; summaries: Record<string, ProductSummary> }> {
  const { data } = await storefrontClient.graphql(GIFTS_QUERY, { variables: { first } });
  const gifts = (data?.products.nodes ?? []).filter((p) => p.handle !== GIFT_WRAP_HANDLE);
  const summaries = await getProductSummaries(
    env,
    gifts.map((g) => g.handle),
  );
  return { gifts, summaries };
}
