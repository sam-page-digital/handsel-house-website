import { SpMark } from "~/components/hh/SpMark";
import { withStorefrontRateLimit } from "@shopify/hydrogen";
import { Link } from "react-router";

import { GiftTile } from "~/components/hh/GiftTile";
import { StoryNote } from "~/components/hh/StoryNote";
import { INTRO_LETTER, PRINCIPLES } from "~/content/site";
import { envContext } from "~/lib/env";
import { loadGifts } from "~/lib/gifts";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/_index";

export function meta() {
  return [
    { title: "Handsel House | Sustainable gifts that tell a story" },
    {
      name: "description",
      content:
        "A home for meaningful gifts in a world of too much. Sustainable, beautifully crafted pieces that come with a story, wrapped and ready to give.",
    },
  ];
}

export const loader = withStorefrontRateLimit(async ({ context }: Route.LoaderArgs) => {
  return loadGifts(context.get(storefrontClientContext), context.get(envContext), 12);
});

export default function Home({ loaderData }: Route.ComponentProps) {
  const { gifts, summaries } = loaderData;
  const collage = gifts
    .map((g) => g.featuredImage)
    .filter((img): img is NonNullable<typeof img> => Boolean(img))
    .slice(0, 3);
  const example = gifts[0];

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="defn">handsel (noun): a gift made as a token of good wishes or luck</p>
            <h1>
              Sustainable Products <em>That Tell a Story</em>
            </h1>
            <p className="lede">
              Handsel House is a unique collection of sustainable, beautifully crafted products that
              tell a wonderful story of treading softly on the planet and the people we share it
              with.
            </p>
            <p className="lede">
              Our products can be bought guilt free, either for yourself or as the perfect gift for
              someone else, and each one includes a beautiful letter to bring the product’s story
              to life.
            </p>
            <div className="cta">
              <Link className="btn" to="/collections/all">
                See the first collection
              </Link>
              <Link className="btn ghost" to="/our-story">
                Why we exist
              </Link>
            </div>
          </div>
          {collage.length === 3 ? (
            <div className="collage" aria-hidden="true">
              {collage.map((img, i) => (
                <img
                  key={img.url}
                  className={["a", "b", "c"][i]}
                  src={`${img.url}${img.url.includes("?") ? "&" : "?"}width=${i ? 500 : 800}`}
                  alt=""
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="letterbay" aria-label="A letter from Handsel House">
        <div className="wrap">
          <article className="letter">
            <span className="seal" aria-hidden="true">
              <img src="/img/mono.png" alt="" />
            </span>
            <figure className="polaroid">
              <img src="/img/sam/sam-polaroid.jpg" alt="Sam Page, smiling in a wildflower field in a yellow jacket" width={700} height={700} loading="lazy" />
              <figcaption>Sam, founder</figcaption>
            </figure>
            <p className="date">A note from us</p>
            <p className="dear">Dear friend,</p>
            <div className="body">
              {INTRO_LETTER.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <p className="sign">
              With warmth,
              <SpMark className="spmark" />
              <b>Sam Page</b>
              <span className="srole">Founder, Handsel House</span>
            </p>
          </article>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h2>A little more thought. A little less impact.</h2>
          <p className="intro">
            We do the looking, the asking and the checking, so that choosing a good gift takes
            minutes.
          </p>
          <div className="steps">
            <div>
              <span>one</span>
              <h3>Chosen with care</h3>
              <p>
                A small collection. Every piece is judged on how it is made, who makes it, how long
                it will last and whether it is a joy to receive.
              </p>
            </div>
            <div>
              <span>two</span>
              <h3>Told with its story</h3>
              <p>
                Each gift arrives with a story card: who made it, where, and why we chose it. The
                story is part of the present.
              </p>
            </div>
            <div>
              <span>three</span>
              <h3>Wrapped and ready</h3>
              <p>
                Gift-ready as standard. Add premium gift wrap and a handwritten message, and send it
                straight to their door.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 8 }}>
        <div className="wrap">
          <p className="eyebrow">The first collection</p>
          <h2>A few gifts. Each with a maker and a story.</h2>
          <p className="intro">We are starting small on purpose. Each of these earned its place.</p>
          <div className="pgrid">
            {gifts.map((g) => (
              <GiftTile key={g.id} product={g} summary={summaries[g.handle]} vendor={g.vendor} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec band">
        <div className="wrap">
          <div>
            <p className="eyebrow" style={{ color: "#E9B7A3" }}>
              In every box
            </p>
            <h2>The story comes with the gift</h2>
            <p style={{ marginTop: 16 }}>
              The person you are giving to should know why this is special. So every Handsel House
              gift carries a folded card that tells them: the maker, the material, the reason it
              was chosen for them.
            </p>
            <p>
              <Link className="btn" to="/gifting">
                How our gifts arrive
              </Link>
            </p>
          </div>
          <div>
            {example ? (
              <StoryNote
                example
                handle={example.handle}
                productTitle={example.title}
                intro={summaries[example.handle]?.headline}
              />
            ) : null}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <p className="eyebrow">What we believe</p>
          <h2>Gifting as an act of care, not excess</h2>
          <div className="princ" style={{ marginTop: 34 }}>
            {PRINCIPLES.slice(0, 6).map(([h, t]) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{t}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 36 }}>
            <Link className="btn ghost" to="/our-story">
              Read our story
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
