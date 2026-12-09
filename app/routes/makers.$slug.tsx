import { withStorefrontRateLimit } from "@shopify/hydrogen";
import { data, Link } from "react-router";

import { GiftTile } from "~/components/hh/GiftTile";
import { envContext } from "~/lib/env";
import { loadGifts } from "~/lib/gifts";
import { MAKER_QUERY, sanityFetch, type Maker } from "~/lib/sanity";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/makers.$slug";

type MakerPage = Maker & { handles: string[] };

export function meta({ loaderData: d }: Route.MetaArgs) {
  const maker = d?.maker;
  if (!maker) return [{ title: "Maker not found | Handsel House" }];
  return [
    { title: `${maker.name}${maker.place ? `, ${maker.place}` : ""} | Handsel House` },
    { name: "description", content: maker.bio ?? `Gifts made by ${maker.name}.` },
  ];
}

export const loader = withStorefrontRateLimit(async ({ context, params }: Route.LoaderArgs) => {
  const env = context.get(envContext);
  const maker = await sanityFetch<MakerPage | null>(env, MAKER_QUERY, { slug: params.slug }, null);
  if (!maker) throw data(null, { status: 404 });
  const { gifts, summaries } = await loadGifts(context.get(storefrontClientContext), env);
  const handles = new Set(maker.handles ?? []);
  return { maker, gifts: gifts.filter((g) => handles.has(g.handle)), summaries };
});

export default function MakerLanding({ loaderData }: Route.ComponentProps) {
  const { maker, gifts, summaries } = loaderData;
  const story = maker.story?.length ? maker.story : maker.bio ? [maker.bio] : [];
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap">
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to="/makers">The makers</Link> / {maker.name}
          </nav>
          <div className="mhero">
            <figure>
              {maker.photo ? (
                <img src={`${maker.photo}?w=1100`} alt={maker.photoAlt ?? maker.name} />
              ) : (
                <div className="ini big" aria-hidden="true">
                  {maker.name.replace(/^The /, "")[0]}
                </div>
              )}
              {maker.photo && maker.photoCredit ? <figcaption>Photo: {maker.photoCredit}</figcaption> : null}
            </figure>
            <div>
              <p className="eyebrow">The maker{maker.place ? ` · ${maker.place}` : ""}</p>
              <h1 className="page-title">{maker.name}</h1>
              {story.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {maker.url ? (
                <p>
                  <a href={maker.url} target="_blank" rel="noopener noreferrer">
                    Visit {maker.name}
                  </a>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>{gifts.length === 1 ? "Their gift with us" : "Their gifts with us"}</h2>
          {gifts.length ? (
            <div className="pgrid">
              {gifts.map((g) => (
                <GiftTile key={g.id} product={g} summary={summaries[g.handle]} vendor={g.vendor} />
              ))}
            </div>
          ) : (
            <p className="intro">Nothing from {maker.name} is in stock right now.</p>
          )}
          <p style={{ marginTop: 28 }}>
            <Link to="/makers">All our makers</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
