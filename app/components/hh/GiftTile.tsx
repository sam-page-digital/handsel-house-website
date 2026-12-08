import { Link } from "react-router";

import type { ProductCardData } from "~/components/ProductCard";
import { formatPrice } from "~/lib/money";
import type { ProductSummary } from "~/lib/sanity";

/** The prototype's product card: photo, maker and place, title, one-line headline, price. */
export function GiftTile({
  product,
  summary,
  vendor,
}: {
  product: ProductCardData;
  summary?: ProductSummary;
  vendor?: string | null;
}) {
  const image = product.featuredImage ?? product.images.nodes[0];
  const maker = summary?.maker ?? vendor;
  return (
    <Link className="gcard" to={`/products/${product.handle}`} prefetch="intent">
      <div className="ph">
        {image ? (
          <img src={`${image.url}${image.url.includes("?") ? "&" : "?"}width=600`} alt={image.altText ?? product.title} loading="lazy" />
        ) : null}
      </div>
      {maker ? (
        <p className="mk">
          {maker}
          {summary?.place ? ` · ${summary.place}` : ""}
        </p>
      ) : null}
      <h3>{product.title}</h3>
      {summary?.headline ? <p>{summary.headline}.</p> : null}
      <span className="pr">{formatPrice(product.priceRange.minVariantPrice)}</span>
    </Link>
  );
}
