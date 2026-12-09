import { Link } from "react-router";

import { envContext } from "~/lib/env";
import { MAKERS_QUERY, sanityFetch, type Maker } from "~/lib/sanity";

import type { Route } from "./+types/makers._index";

type MakerRow = Maker & { products: Array<{ handle: string; title: string }> };

export function meta() {
  return [
    { title: "The makers | Handsel House" },
    {
      name: "description",
      content:
        "The workshops, studios, mills and social enterprises behind every Handsel House gift.",
    },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const makers = await sanityFetch<MakerRow[]>(context.get(envContext), MAKERS_QUERY, {}, []);
  return { makers };
}

export default function Makers({ loaderData }: Route.ComponentProps) {
  const { makers } = loaderData;
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap">
          <p className="eyebrow">The makers</p>
          <h1 className="page-title">The people behind the gifts</h1>
          <p className="intro">
            Workshops, studios, mills and social enterprises. We are proud to stand next to them.
          </p>
          <div style={{ display: "grid", gap: 18 }}>
            {makers.map((m) => (
              <div key={m._id} className="maker">
                {m.photo ? (
                  <img className="mthumb" src={`${m.photo}?w=200&h=200&fit=crop`} alt="" loading="lazy" />
                ) : (
                  <div className="ini" aria-hidden="true">
                    {m.name.replace(/^The /, "")[0]}
                  </div>
                )}
                <div>
                  {m.place ? <p className="eyebrow">{m.place}</p> : null}
                  <h3>{m.slug ? <Link to={`/makers/${m.slug}`}>{m.name}</Link> : m.name}</h3>
                  {m.bio ? <p>{m.bio}</p> : null}
                  <p>
                    {m.products.map((p, i) => (
                      <span key={p.handle}>
                        {i ? " · " : ""}
                        <Link to={`/products/${p.handle}`}>{p.title}</Link>
                      </span>
                    ))}
                    {m.url ? (
                      <>
                        {m.products.length ? " · " : ""}
                        <a href={m.url} target="_blank" rel="noopener noreferrer">
                          Visit {m.name}
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
