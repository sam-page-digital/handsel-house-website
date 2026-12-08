import { createContext } from "react-router";

export type Env = {
  MOCK_SHOP?: string;
  PRIVATE_STOREFRONT_API_TOKEN?: string;
  PUBLIC_CHECKOUT_DOMAIN?: string;
  PUBLIC_STORE_DOMAIN?: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID?: string;
  SESSION_SECRET?: string;
  SHOP_ID?: string;
  /** Sanity content (story, makers, pages). Project and dataset are public. */
  PUBLIC_SANITY_PROJECT_ID?: string;
  PUBLIC_SANITY_DATASET?: string;
  /** Optional read token, only needed for a private dataset or draft previews. */
  PRIVATE_SANITY_API_TOKEN?: string;
  /** Claude API key for the gift finder. Without it the finder falls back to keyword matching. */
  PRIVATE_ANTHROPIC_API_KEY?: string;
};

export const envContext = createContext<Env>();
