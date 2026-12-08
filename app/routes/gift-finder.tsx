import { withStorefrontRateLimit } from "@shopify/hydrogen";
import { Form, useNavigation } from "react-router";
import { useRef } from "react";

import { GiftTile } from "~/components/hh/GiftTile";
import { envContext } from "~/lib/env";
import { findGifts, type CatalogueItem } from "~/lib/gift-finder.server";
import { loadGifts } from "~/lib/gifts";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/gift-finder";

export function meta() {
  return [
    { title: "Gift finder | Handsel House" },
    {
      name: "description",
      content:
        "Tell us who it's for and we'll suggest the gifts from our collection that suit them best, and say why.",
    },
  ];
}

const EXAMPLES: Array<[string, string]> = [
  ["A first home", "My sister, who has just moved into her first flat and loves cooking for friends."],
  ["A retirement", "A colleague who is retiring after 30 years. Loves walking, birds and a good notebook."],
  ["Someone who hates waste", "My partner, who feels the cold, cares about the planet and hates waste."],
];

const OCCASIONS = ["Birthday", "Christmas", "Thank you", "New home", "Retirement", "Wedding or anniversary", "Just because"];
const BUDGETS = [30, 60, 100, 200];

export const action = withStorefrontRateLimit(async ({ request, context }: Route.ActionArgs) => {
  const form = await request.formData();
  const who = String(form.get("who") ?? "").trim().slice(0, 600);
  const occasion = String(form.get("occasion") ?? "").slice(0, 60);
  const budget = Number(form.get("budget")) || 0;
  if (!who) return { error: "Tell us a little about who it's for." };

  const env = context.get(envContext);
  const { gifts, summaries } = await loadGifts(context.get(storefrontClientContext), env);
  const items: CatalogueItem[] = gifts.map((g) => {
    const s = summaries[g.handle];
    return {
      handle: g.handle,
      name: g.title,
      maker: s?.maker ?? g.vendor,
      place: s?.place,
      price_gbp: Number(g.priceRange.minVariantPrice.amount),
      themes: s?.themes,
      headline: s?.headline,
      intro: s?.intro,
      why_we_stock_it: s?.why,
    };
  });
  const result = await findGifts(env, items, { who, occasion, budget });
  const byHandle = Object.fromEntries(gifts.map((g) => [g.handle, g]));
  return {
    who,
    note: result.note,
    source: result.source,
    picks: result.picks
      .filter((p) => byHandle[p.handle])
      .map((p) => ({ reason: p.reason, product: byHandle[p.handle], summary: summaries[p.handle] })),
  };
});

export default function GiftFinder({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle" && navigation.formMethod === "POST";
  const whoRef = useRef<HTMLTextAreaElement>(null);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="sec tight">
        <div className="wrap">
          <p className="eyebrow">Gift finder</p>
          <h1 className="page-title">Tell us who it's for</h1>
          <p className="intro">
            Describe the person, the occasion and what they love. We'll suggest the gifts from our
            collection that suit them best, and say why.
          </p>
          <Form method="post" className="gf">
            <label htmlFor="gfWho" className="eyebrow">
              Who is it for?
            </label>
            <textarea
              ref={whoRef}
              id="gfWho"
              name="who"
              rows={4}
              required
              maxLength={600}
              defaultValue={actionData && "who" in actionData ? actionData.who : undefined}
              placeholder="My dad, 70 this spring. Spends every morning in the garden, reads the paper cover to cover, and has every gadget going. Hates clutter."
            />
            <div className="gfrow">
              <label>
                <span className="eyebrow">Occasion</span>
                <select name="occasion" defaultValue="">
                  <option value="">Any</option>
                  {OCCASIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="eyebrow">Budget</span>
                <select name="budget" defaultValue="">
                  <option value="">Any</option>
                  {BUDGETS.map((b) => (
                    <option key={b} value={b}>
                      Up to £{b}
                    </option>
                  ))}
                </select>
              </label>
              <button className="btn" type="submit" disabled={busy}>
                {busy ? "Thinking…" : "Find their gift"}
              </button>
            </div>
            <div className="gfeg">
              <span className="eyebrow">Or try</span>
              {EXAMPLES.map(([label, text]) => (
                <button
                  key={label}
                  type="button"
                  className="chip"
                  onClick={() => {
                    if (whoRef.current) {
                      whoRef.current.value = text;
                      whoRef.current.focus();
                    }
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </Form>
          <div id="gfOut" aria-live="polite">
            {busy ? (
              <p className="gfwait biro">Looking through the collection…</p>
            ) : actionData && "error" in actionData ? (
              <p className="gfwait biro">{actionData.error}</p>
            ) : actionData && "picks" in actionData ? (
              <>
                {actionData.note ? <p className="biro gfnote">{actionData.note}</p> : null}
                <div className="gfpicks">
                  {actionData.picks.map((p) => (
                    <div key={p.product.id} className="gfpick">
                      <GiftTile product={p.product} summary={p.summary} vendor={p.product.vendor} />
                      <p className="biro">{p.reason}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <p className="gfsmall">
            Suggestions come only from our collection. The finder uses Claude, an AI, and can get
            things wrong, so check the product page before you buy. What you type is used only to
            make these suggestions.
          </p>
        </div>
      </section>
    </main>
  );
}
