import { Link } from "react-router";

import { StoryNote } from "~/components/hh/StoryNote";

export function meta() {
  return [
    { title: "Gifting | Handsel House" },
    {
      name: "description",
      content:
        "How Handsel House gifts arrive: gift-ready, with a story card and your message, with optional premium gift wrap.",
    },
  ];
}

export default function Gifting() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap prose">
          <p className="eyebrow">Gifting</p>
          <h1>Thoughtfully chosen. Beautifully given.</h1>
          <p className="big">
            Opening a gift should feel special without leaving a pile of waste behind. This is how
            ours arrive.
          </p>
        </div>
        <div className="wrap" style={{ marginTop: 26 }}>
          <div className="steps">
            <div>
              <span>always</span>
              <h3>Gift-ready</h3>
              <p>
                Protected and presented, in packaging chosen to be reused or recycled. No more of it
                than the gift needs.
              </p>
            </div>
            <div>
              <span>always</span>
              <h3>A story card</h3>
              <p>
                A folded card that tells the person receiving it who made their gift, where, and
                why it was chosen.
              </p>
            </div>
            <div>
              <span>always</span>
              <h3>Your message</h3>
              <p>Add a few words of your own at no cost. We never put prices in the parcel.</p>
            </div>
          </div>
        </div>
        <section className="sec band" style={{ marginTop: 56 }}>
          <div className="wrap">
            <div>
              <p className="eyebrow" style={{ color: "#E9B7A3" }}>
                Optional
              </p>
              <h2>Premium gift wrap</h2>
              <p style={{ marginTop: 16 }}>
                For the moments that deserve a little more. We wrap your gift by hand in recyclable
                paper, tie it with a cotton ribbon that can be kept, and write your message by hand
                on the card.
              </p>
              <p>
                Choose it on any product page. You can send the gift to yourself, or straight to the
                person it is for.
              </p>
              <p>
                <Link className="btn" to="/collections/all">
                  Choose a gift
                </Link>
              </p>
            </div>
            <div>
              <StoryNote example handle="gifting" productTitle="gifts" />
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
