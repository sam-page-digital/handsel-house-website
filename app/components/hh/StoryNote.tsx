import { FOUNDER_NOTE } from "~/content/site";

import { QrMark } from "./QrMark";
import { Signature } from "./Signature";

const firstSentence = (text: string) => (text.match(/^.*?[.!?](?=\s|$)/) || [text])[0];

/**
 * The handwritten note that travels in the box, shown folded on the page.
 * The website version never shows the printed note's voucher.
 */
export function StoryNote({
  handle,
  productTitle,
  intro,
  makerLine,
  example = false,
  open = false,
}: {
  handle: string;
  productTitle: string;
  intro?: string;
  makerLine?: string;
  example?: boolean;
  open?: boolean;
}) {
  return (
    <details className="scard" open={open}>
      <summary>
        <i />
        <img src="/img/mono.png" alt="" width={58} height={58} />
        <span>Unfold to read the note that comes with it</span>
        <small>
          {example
            ? `an example: the note that travels with our ${productTitle}`
            : `the note in the box: ${productTitle}`}
        </small>
      </summary>
      <div className="sheet note">
        <div className="paper">
          <p className="biro dear">A little note about your gift</p>
          {intro ? <p className="biro">{firstSentence(intro)}</p> : null}
          {makerLine ? <p className="biro">{firstSentence(makerLine)}</p> : null}
          <p className="biro">{FOUNDER_NOTE}</p>
          <Signature />
          <div className="nfoot">
            <div className="qr">
              <QrMark seed={handle} />
              <p className="biro">Scan for the full story</p>
            </div>
            <img className="nlogo" src="/img/logo-teal.png" alt="Handsel House" />
          </div>
        </div>
      </div>
    </details>
  );
}
