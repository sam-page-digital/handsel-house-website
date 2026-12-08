import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

import { useCart } from "~/lib/cart";
import { CART_DRAWER_ID, openDialogFromLinkClick } from "~/lib/cart-drawer";
import type { StorefrontShop } from "~/lib/storefront-shop";

function cartCountLabel(count: number) {
  return count === 1 ? "Basket (1 item)" : `Basket (${count} items)`;
}

function liveCartCountLabel(count: number) {
  return count === 1 ? "1 item in basket" : `${count} items in basket`;
}

export const MAIN_NAV = [
  { to: "/collections/all", label: "The collection" },
  { to: "/gift-finder", label: "Gift finder" },
  { to: "/our-story", label: "Our story" },
  { to: "/makers", label: "The makers" },
  { to: "/gifting", label: "Gifting" },
];

function displayCount(count: number) {
  return count > 99 ? "99+" : String(count);
}

// Outside /cart the count fills in after the first browser load, so the live region stays silent
// until the shopper changes the count, instead of announcing the loaded count on every page. A
// change made during the load counts: the first loaded count already includes it.
function useCartCountAnnouncement(totalQuantity: number, loading: boolean): string {
  const mountedQuantity = useRef(totalQuantity);
  const loadedQuantity = useRef<number | null>(null);
  const changedDuringLoad = useRef(false);
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    if (loading) {
      if (totalQuantity !== mountedQuantity.current) changedDuringLoad.current = true;
      return;
    }
    if (loadedQuantity.current === null) {
      loadedQuantity.current = totalQuantity;
      if (changedDuringLoad.current) setChanged(true);
    } else if (totalQuantity !== loadedQuantity.current) {
      setChanged(true);
    }
  }, [loading, totalQuantity]);
  return changed ? liveCartCountLabel(totalQuantity) : "";
}

export function Header({ shopInfo }: { shopInfo: StorefrontShop }) {
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  // During the first load the count covers only changes made so far, so show none.
  const loading = useCart((state) => state.loading);
  const cartCountAnnouncement = useCartCountAnnouncement(totalQuantity, loading);

  return (
    <header className="top">
      <div className="wrap">
        <Link className="logo" to="/" aria-label={`${shopInfo.name}, home`}>
          <img className="d" src="/img/logo-teal.png" alt={shopInfo.name} width={472} height={228} />
          <img className="n" src="/img/logo-cream.png" alt={shopInfo.name} width={472} height={228} />
        </Link>
        <nav aria-label="Main">
          {MAIN_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} prefetch="intent">
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/cart"
          className="bag"
          aria-label={loading ? "Basket" : cartCountLabel(totalQuantity)}
          aria-controls={CART_DRAWER_ID}
          aria-haspopup="dialog"
          data-testid="cart-trigger"
          onClick={(event) => openDialogFromLinkClick(event, CART_DRAWER_ID)}
        >
          Basket <b>{loading ? "" : displayCount(totalQuantity)}</b>
        </Link>
        <span aria-live="polite" aria-atomic="true" className="sr-only">
          {cartCountAnnouncement}
        </span>
      </div>
    </header>
  );
}
