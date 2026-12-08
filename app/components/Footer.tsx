import { Link } from "react-router";

import type { StorefrontShop } from "~/lib/storefront-shop";

export function Footer({ shopInfo }: { shopInfo: StorefrontShop }) {
  return (
    <footer>
      <div className="wrap">
        <div>
          <img src="/img/logo-cream.png" alt={shopInfo.name} width={472} height={228} />
          <p>A home for meaningful gifts in a world of too much. Thoughtfully chosen. Beautifully given.</p>
        </div>
        <nav aria-labelledby="footer-explore">
          <h3 id="footer-explore">Explore</h3>
          <Link to="/collections/all">The collection</Link>
          <Link to="/our-story">Our story</Link>
          <Link to="/about">About us</Link>
          <Link to="/makers">The makers</Link>
          <Link to="/gift-finder">Gift finder</Link>
          <Link to="/gifting">Gifting</Link>
        </nav>
        <nav aria-labelledby="footer-help">
          <h3 id="footer-help">Help</h3>
          <Link to="/account">Your account</Link>
          <Link to="/policies">Delivery, returns and privacy</Link>
        </nav>
        <p className="fine">© {new Date().getFullYear()} {shopInfo.name}.</p>
      </div>
    </footer>
  );
}
