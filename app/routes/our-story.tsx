import { Link } from "react-router";

import { INTRO_LETTER, PRINCIPLES } from "~/content/site";

export function meta() {
  return [
    { title: "Our story | Handsel House" },
    {
      name: "description",
      content:
        "Why Handsel House exists: a home for meaningful gifts in a world of too much, chosen with care and honest about what we do not yet know.",
    },
  ];
}

export default function OurStory() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap prose">
          <p className="eyebrow">Our story</p>
          <h1>A home for meaningful gifts in a world of too much</h1>
          {INTRO_LETTER.map((t, i) => (
            <p key={t} className={i ? undefined : "big"}>
              {t}
            </p>
          ))}
          <h2>The name</h2>
          <p>
            <strong>Handsel</strong> is an old word. As a noun it means a gift made as a token of
            good wishes or luck. As a verb it means to begin something with a token of luck or
            pleasure. A gift is not only an object. It is a gesture.
          </p>
          <p>
            <strong>House</strong> is the warmth: a home for beautiful objects, meaningful stories
            and thoughtful people.
          </p>
          <h2>The problem we are trying to solve</h2>
          <p>
            We give gifts to celebrate, to thank, to comfort and to show people we care. That has
            not changed. What has changed is that most of the people we love already have what they
            need, and many of us have grown uneasy about buying more things for the sake of it.
          </p>
          <p>
            So we want to give something meaningful, struggle to find it, worry about waste, and
            run out of time to look. Handsel House exists to make that easier.
          </p>
          <h2>What we believe</h2>
        </div>
        <div className="wrap">
          <div className="princ" style={{ margin: "14px 0 10px" }}>
            {PRINCIPLES.map(([h, t]) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{t}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="wrap prose">
          <h2>How we choose</h2>
          <p>
            The collection is small because every piece has to earn its place. We look at eight
            things: its effect on the environment, the people who make it, its quality, its design,
            how good it is to give, its story, how unusual it is, and whether it makes commercial
            sense for the maker and for us.
          </p>
          <p>
            We also publish what we do not know. On every product page you will find a short table
            called ‘Where it comes from’, with the gaps left in.
          </p>
          <h2>Six interests, not one</h2>
          <p>
            Most companies are run for their shareholders. We are inspired by the Future Guardian
            model pioneered by Riversimple, which asks a business to balance six: the environment,
            customers, the community, staff, investors and partners. We want to be good for all of
            them.
          </p>
          <h2>Where we are, honestly</h2>
          <p>
            Handsel House is at the very beginning. We hope to create work for people who face
            barriers to employment, and for most of our profit to go to good causes in time.
            Neither is in place yet, and we will say so until they are.
          </p>
          <p>
            For now there is a small collection, a handful of makers, and an idea: not to sell more
            things, but to help people give better. One thoughtful gift at a time.
          </p>
          <p style={{ marginTop: 30 }}>
            <Link className="btn" to="/collections/all">
              See the first collection
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
