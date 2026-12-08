import { withStorefrontRateLimit } from "@shopify/hydrogen";
import { Link } from "react-router";

import { GiftTile } from "~/components/hh/GiftTile";
import { FILTER_THEMES, THEMES } from "~/content/site";
import { envContext } from "~/lib/env";
import { loadGifts } from "~/lib/gifts";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/collections.all";

export function meta() {
  return [
    { title: "The collection | Handsel House" },
    {
      name: "description",
      content:
        "Beautiful things with meaningful stories: sustainable gifts from small makers, each with the story of who made it and why we chose it.",
    },
  ];
}

export const loader = withStorefrontRateLimit(async ({ context, url }: Route.LoaderArgs) => {
  const { gifts, summaries } = await loadGifts(
    context.get(storefrontClientContext),
    context.get(envContext),
  );
  const theme = url.searchParams.get("theme") ?? "";
  const list = theme ? gifts.filter((g) => summaries[g.handle]?.themes?.includes(theme)) : gifts;
  return { gifts: list, summaries, theme };
});

export default function Collection({ loaderData }: Route.ComponentProps) {
  const { gifts, summaries, theme } = loaderData;
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap">
          <p className="eyebrow">The first collection</p>
          <h1 className="page-title">Beautiful things with meaningful stories</h1>
          <p className="intro">Browse them all, or by what matters to you.</p>
          <div className="chips" role="group" aria-label="Filter the collection">
            <Link className="chip" to="/collections/all" aria-current={!theme ? "true" : undefined} preventScrollReset>
              Everything
            </Link>
            {FILTER_THEMES.map((f) => (
              <Link
                key={f}
                className="chip"
                to={`/collections/all?theme=${f}`}
                aria-current={theme === f ? "true" : undefined}
                preventScrollReset
              >
                {THEMES[f]}
              </Link>
            ))}
          </div>
          {gifts.length ? (
            <div className="pgrid">
              {gifts.map((g) => (
                <GiftTile key={g.id} product={g} summary={summaries[g.handle]} vendor={g.vendor} />
              ))}
            </div>
          ) : (
            <p className="intro">Nothing here yet for that. Try another, or see everything.</p>
          )}
        </div>
      </section>
    </main>
  );
}
