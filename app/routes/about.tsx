import { Link } from "react-router";

import { Signature } from "~/components/hh/Signature";
import { FOUNDER } from "~/content/site";
import { envContext } from "~/lib/env";
import { sanityFetch, TEAM_QUERY } from "~/lib/sanity";

import type { Route } from "./+types/about";

type TeamMember = { _id: string; name: string; role?: string; bio?: string[]; photo?: string };

export function meta() {
  return [
    { title: "About us | Handsel House" },
    {
      name: "description",
      content:
        "The people behind Handsel House: a small team with one idea, to help people give better.",
    },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const team = await sanityFetch<TeamMember[]>(context.get(envContext), TEAM_QUERY, {}, []);
  return { team };
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function About({ loaderData }: Route.ComponentProps) {
  const { team } = loaderData;
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap">
          <p className="eyebrow">About us</p>
          <h1 className="page-title">The people behind Handsel House</h1>
          <p className="intro">
            A small team with one idea: not to sell more things, but to help people give better.
          </p>
          <article className="founder">
            <div className="face" aria-hidden="true">
              {FOUNDER.initials}
            </div>
            <div>
              <p className="eyebrow">{FOUNDER.role}</p>
              <h2>{FOUNDER.name}</h2>
              {FOUNDER.bio.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <Signature pre="with warmth," role={null} />
            </div>
          </article>
          {team.length ? (
            <>
              <h2 style={{ margin: "56px 0 8px" }}>The team</h2>
              <div className="team">
                {team.map((m) => (
                  <div key={m._id} className="member">
                    {m.photo ? (
                      <img className="face" src={`${m.photo}?w=480&h=600&fit=crop`} alt="" />
                    ) : (
                      <div className="face" aria-hidden="true">
                        {initials(m.name)}
                      </div>
                    )}
                    <h3>{m.name}</h3>
                    {m.role ? <p className="eyebrow">{m.role}</p> : null}
                    {m.bio?.map((t) => <p key={t}>{t}</p>)}
                  </div>
                ))}
              </div>
            </>
          ) : null}
          <p style={{ marginTop: 40, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn" to="/our-story">
              Read our story
            </Link>
            <Link className="btn ghost" to="/makers">
              Meet the makers
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
