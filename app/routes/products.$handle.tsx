import {
  AnalyticsEvent,
  buildProductSelectionSearchParams,
  canAddToCart,
  getSelectedProductOptions,
  gql,
  sanitizeQuantity,
  withStorefrontRateLimit,
  type SelectedOption,
} from "@shopify/hydrogen";
import { ProductView, ShopPayButton } from "@shopify/hydrogen/react";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { GiftTile } from "~/components/hh/GiftTile";
import { Signature } from "~/components/hh/Signature";
import { StoryNote } from "~/components/hh/StoryNote";
import { PRODUCT_CARD_FRAGMENT } from "~/components/ProductCard";
import { GIFT_WRAP_HANDLE } from "~/content/site";
import { openCartDrawer } from "~/lib/cart-drawer";
import { envContext } from "~/lib/env";
import { formatPrice, salePercent } from "~/lib/money";
import { ProductProvider, useProductForm } from "~/lib/product";
import {
  getProductSummaries,
  PRODUCT_STORY_QUERY,
  sanityFetch,
  type ProductStory,
} from "~/lib/sanity";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/products.$handle";

const PRODUCT_VARIANT_FRAGMENT = gql(`
  fragment ProductVariantFields on ProductVariant {
    id
    title
    availableForSale
    quantityAvailable
    selectedOptions {
      name
      value
    }
    price {
      amount
      currencyCode
    }
    compareAtPrice {
      amount
      currencyCode
    }
    image {
      id
      url
      altText
      width
      height
    }
    product {
      title
      handle
    }
    sku
  }
`);

const PRODUCT_QUERY = gql(
  `
    query ProductPage(
      $handle: String!
      $selectedOptions: [SelectedOptionInput!]!
      $giftWrapHandle: String!
      $country: CountryCode
      $language: LanguageCode
    ) @inContext(country: $country, language: $language) {
      product(handle: $handle) {
        id
        handle
        title
        vendor
        description
        descriptionHtml
        requiresSellingPlan
        encodedVariantExistence
        encodedVariantAvailability
        featuredImage {
          id
          url
          altText
          width
          height
        }
        images(first: 20) {
          nodes {
            id
            url
            altText
            width
            height
          }
        }
        variants(first: 50) {
          nodes {
            image {
              url
            }
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        options {
          name
          optionValues {
            name
            firstSelectableVariant {
              ...ProductVariantFields
            }
            swatch {
              color
              image {
                previewImage {
                  url
                }
              }
            }
          }
        }
        selectedOrFirstAvailableVariant(
          selectedOptions: $selectedOptions
          ignoreUnknownOptions: true
          caseInsensitiveMatch: true
        ) {
          ...ProductVariantFields
        }
        adjacentVariants(
          selectedOptions: $selectedOptions
          ignoreUnknownOptions: true
          caseInsensitiveMatch: true
        ) {
          ...ProductVariantFields
        }
      }
      products(first: 8) {
        nodes {
          ...ProductCard
          vendor
        }
      }
      giftWrap: product(handle: $giftWrapHandle) {
        featuredImage {
          url
          altText
        }
        variants(first: 1) {
          nodes {
            id
            availableForSale
            price {
              amount
              currencyCode
            }
          }
        }
      }
    }
  `,
  [PRODUCT_VARIANT_FRAGMENT, PRODUCT_CARD_FRAGMENT],
);

export function meta({ loaderData: data }: Route.MetaArgs) {
  if (!data) return [{ title: "Handsel House" }];
  const { product, story } = data;
  const maker = story?.maker?.name ?? product.vendor;
  return [
    { title: `${product.title}${maker ? ` by ${maker}` : ""} | Handsel House` },
    { name: "description", content: story?.sub ?? product.description.slice(0, 160) },
  ];
}

export const loader = withStorefrontRateLimit(
  async ({ context, params, url }: Route.LoaderArgs) => {
    const handle = params.handle;
    if (!handle) throw new Response("Not Found", { status: 404 });

    const storefrontClient = context.get(storefrontClientContext);
    const selectedOptions = getSelectedProductOptions({
      searchParams: url.searchParams,
    });
    const env = context.get(envContext);
    const [{ data }, story] = await Promise.all([
      storefrontClient.graphql(PRODUCT_QUERY, {
        variables: { handle, selectedOptions, giftWrapHandle: GIFT_WRAP_HANDLE },
      }),
      sanityFetch<ProductStory | null>(env, PRODUCT_STORY_QUERY, { handle }, null),
    ]);

    if (!data?.product || handle === GIFT_WRAP_HANDLE) {
      throw new Response("Not Found", { status: 404 });
    }

    const relatedProducts = data.products.nodes
      .filter((product) => product.handle !== handle && product.handle !== GIFT_WRAP_HANDLE)
      .slice(0, 3);
    const relatedSummaries = await getProductSummaries(
      env,
      relatedProducts.map((p) => p.handle),
    );
    const wrap = data.giftWrap?.variants.nodes[0];

    return {
      product: data.product,
      story,
      giftWrap: wrap?.availableForSale
        ? { id: wrap.id, price: wrap.price, image: data.giftWrap?.featuredImage ?? null }
        : null,
      relatedProducts,
      relatedSummaries,
    };
  },
);

type ProductData = Route.ComponentProps["loaderData"]["product"];
type ProductVariant = NonNullable<ProductData["selectedOrFirstAvailableVariant"]>;

type ProductImage = {
  id?: string | null;
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

type SwatchValue = {
  color?: string | null;
  imageUrl?: string | null;
};

function toRouterLocation(url: string) {
  return url;
}

function variantUrl(
  product: { handle: string; options: Array<{ name: string }> },
  selectedOptions: SelectedOption[],
  handle = product.handle,
  base: URLSearchParams = new URLSearchParams(),
) {
  const params = buildProductSelectionSearchParams({
    selectedOptions,
    optionNames: product.options.map((option) => option.name),
    base,
  });
  const query = params.toString();
  return `/products/${handle}${query ? `?${query}` : ""}`;
}

function buildSwatchLookup(product: ProductData) {
  const lookup = new Map<string, SwatchValue>();
  for (const option of product.options) {
    for (const value of option.optionValues) {
      const swatch = value.swatch;
      lookup.set(`${option.name}:${value.name}`, {
        color: swatch?.color ?? null,
        imageUrl: swatch?.image?.previewImage?.url ?? null,
      });
    }
  }
  return lookup;
}

function hasSwatchData(product: ProductData, optionName: string) {
  const option = product.options.find((candidate) => candidate.name === optionName);
  return Boolean(
    option?.optionValues.some(
      (value) => value.swatch?.color || value.swatch?.image?.previewImage?.url,
    ),
  );
}

function ProductViewedTracker({ product }: { product: ProductData }) {
  useEffect(() => {
    const selectedVariant = product.selectedOrFirstAvailableVariant;
    window.Shopify?.analytics?.publish(AnalyticsEvent.PRODUCT_VIEWED, {
      products: [
        {
          id: product.id,
          title: product.title,
          price: selectedVariant?.price ?? product.priceRange.minVariantPrice,
          vendor: product.vendor ?? "",
          variantId: selectedVariant?.id ?? product.id,
          variantTitle: selectedVariant?.title ?? product.title,
          quantity: 1,
          sku: selectedVariant?.sku,
        },
      ],
    });
  }, [product]);

  return null;
}

/**
 * Images belong to a colour when they follow that colour's variant image in the product's
 * media order (up to the next variant image). Images before the first variant image are shared.
 * Choosing a colour shows its own images first, then the shared ones.
 */
function useGalleryImages(product: ProductData, selectedVariant: ProductVariant | null) {
  return useMemo(() => {
    const all = product.images.nodes;
    const variantUrls = new Set(
      product.variants.nodes.map((v) => v.image?.url).filter((u): u is string => Boolean(u)),
    );
    const selectedUrl = selectedVariant?.image?.url;
    if (!selectedUrl || variantUrls.size === 0 || !all.some((i) => i.url === selectedUrl)) {
      const first = selectedVariant?.image ?? product.featuredImage;
      return first ? [first, ...all.filter((i) => i.url !== first.url)] : all;
    }
    const own: ProductImage[] = [];
    const shared: ProductImage[] = [];
    let owner: string | null = null;
    for (const image of all) {
      if (variantUrls.has(image.url)) owner = image.url;
      if (owner === null) shared.push(image);
      else if (owner === selectedUrl) own.push(image);
    }
    return [...own, ...shared];
  }, [product, selectedVariant]);
}

function sized(url: string, width: number) {
  // Sanity's image CDN takes `w`; Shopify's takes `width`.
  const param = url.includes("cdn.sanity.io") ? "w" : "width";
  return `${url}${url.includes("?") ? "&" : "?"}${param}=${width}`;
}

/** Shown last in every product gallery: how the gift arrives. */
const GIFT_BAG_IMAGE = {
  url: "/img/gift-bag.jpg",
  altText: "Your gift arrives in a teal Handsel House paper bag, sealed with our sticker",
  width: 1199,
  height: 1312,
};

function ZoomViewer({
  images,
  index,
  onIndex,
  onClose,
  title,
}: {
  images: Array<{ url: string; altText?: string | null }>;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  title: string;
}) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const image = images[index] ?? images[0];
  const go = (d: number) => {
    setZoomed(false);
    onIndex((index + d + images.length) % images.length);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) go(1);
      if (e.key === "ArrowLeft" && images.length > 1) go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  });
  const track = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  if (!image) return null;
  return (
    <div className="zoomview" role="dialog" aria-modal="true" aria-label={`${title} photos`}>
      <button type="button" className="zclose" onClick={onClose} aria-label="Close">
        ×
      </button>
      <div
        className={`zstage${zoomed ? " on" : ""}`}
        onClick={(e) => {
          track(e);
          setZoomed((z) => !z);
        }}
        onMouseMove={zoomed ? track : undefined}
      >
        <img
          src={sized(image.url, 2400)}
          alt={image.altText ?? title}
          style={{ transformOrigin: origin }}
          draggable={false}
        />
      </div>
      {images.length > 1 ? (
        <>
          <button type="button" className="znav prev" onClick={() => go(-1)} aria-label="Previous photo">
            ‹
          </button>
          <button type="button" className="znav next" onClick={() => go(1)} aria-label="Next photo">
            ›
          </button>
          <p className="zcount">
            {index + 1} of {images.length}
          </p>
        </>
      ) : null}
      <p className="ztip">{zoomed ? "Move to look around. Click to zoom out." : "Click the photo to zoom in."}</p>
    </div>
  );
}

/** The maker's own photo, so the brand and its story are in the gallery as well as further down. */
function makerGalleryImage(maker: ProductStory["maker"]) {
  if (!maker?.photo) return null;
  return {
    url: maker.photo,
    altText: maker.photoAlt ?? `${maker.name}, the maker`,
    width: null,
    height: null,
  };
}

function ProductGallery({
  product,
  selectedVariant,
  maker,
}: {
  product: ProductData;
  selectedVariant: ProductVariant | null;
  maker?: ProductStory["maker"];
}) {
  const productImages = useGalleryImages(product, selectedVariant);
  const makerImage = makerGalleryImage(maker);
  const images = useMemo(
    () => [...productImages, ...(makerImage ? [makerImage] : []), GIFT_BAG_IMAGE],
    [productImages, makerImage?.url],
  );
  const key = images.map((i) => i.url).join("|");
  const [active, setActive] = useState(0);

  useEffect(() => setActive(0), [key]);

  const [zoomOpen, setZoomOpen] = useState(false);
  const current = images[active] ?? images[0];
  if (!current) return <div className="gal" data-testid="product-gallery" />;

  return (
    <div className="gal" data-testid="product-gallery">
      <button
        type="button"
        className="big zoomable"
        aria-label="Zoom in on this photo"
        onClick={() => setZoomOpen(true)}
      >
        <img
          src={sized(current.url, 1200)}
          alt={current.altText ?? product.title}
          width={current.width ?? undefined}
          height={current.height ?? undefined}
          loading="eager"
          fetchPriority="high"
          data-testid="product-gallery-image"
        />
        <span className="zoomhint" aria-hidden="true">Click to zoom</span>
      </button>
      {zoomOpen ? (
        <ZoomViewer
          images={images}
          index={active}
          onIndex={setActive}
          onClose={() => setZoomOpen(false)}
          title={product.title}
        />
      ) : null}
      {images.length > 1 ? (
        <div className="thumbs" role="group" aria-label="Product photos">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              aria-pressed={index === active}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              onClick={() => setActive(index)}
            >
              <img src={sized(image.url, 200)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PriceBlock({
  product,
  selectedVariant,
}: {
  product: ProductData;
  selectedVariant: ProductVariant | null;
}) {
  const price = selectedVariant?.price ?? product.priceRange.minVariantPrice;
  const compareAt = selectedVariant?.compareAtPrice;
  const percent = salePercent(price, compareAt);

  return (
    <div className="mt-4" data-product-price>
      <div className="inline-flex flex-wrap items-baseline gap-2">
        {compareAt && percent ? (
          <>
            <span className="text-sale font-medium">
              <span className="sr-only">Sale price: </span>
              {formatPrice(price)}
            </span>
            <s className="text-compare text-sm">
              <span className="sr-only">Regular price: </span>
              {formatPrice(compareAt)}
            </s>
            <span className="text-sale text-sm font-medium" aria-label={`Save ${percent}%`}>
              (-{percent}%)
            </span>
          </>
        ) : (
          <span className="text-on-surface font-medium">
            <span className="sr-only">Price: </span>
            {formatPrice(price)}
          </span>
        )}
      </div>
    </div>
  );
}

function InventoryHint({ selectedVariant }: { selectedVariant: ProductVariant | null }) {
  if (!selectedVariant) return null;
  if (!selectedVariant.availableForSale) {
    return (
      <div className="mt-3">
        <div className="flex items-center gap-2 text-sm" data-product-inventory>
          <span
            className="bg-critical inline-block h-2 w-2 shrink-0 rounded-full"
            aria-hidden="true"
          />
          <span className="text-critical font-medium">Out of stock</span>
        </div>
      </div>
    );
  }

  const quantity = selectedVariant.quantityAvailable;
  if (quantity == null || quantity > 5) return null;

  return (
    <div className="mt-3">
      <div className="flex items-center gap-2 text-sm" data-product-inventory>
        <span
          className="bg-warning inline-block h-2 w-2 shrink-0 rounded-full"
          aria-hidden="true"
        />
        <span className="text-warning font-medium">Only {quantity} left in stock</span>
      </div>
    </div>
  );
}

// Mirrors React Router's own Link guard: a modified or non-primary click belongs to
// the browser (new tab, new window), so the href must stay in charge of it.
function isPlainActivation(event: MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    (!event.currentTarget.target || event.currentTarget.target === "_self")
  );
}

function VariantOptions({ product }: { product: ProductData }) {
  const { options, register } = useProductForm();
  const swatches = useMemo(() => buildSwatchLookup(product), [product]);
  const location = useLocation();
  const baseParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

  // Single-variant products carry Shopify's placeholder "Title: Default Title" option; hide it.
  const visibleOptions = options.filter(
    (option) => !(option.values.length === 1 && option.values[0]?.name === "Default Title"),
  );
  if (visibleOptions.length === 0) return null;

  return (
    <div className="swatch-buttons space-y-4">
      {visibleOptions.map((option) => {
        const selectedValue = option.values.find((value) => value.selected)?.name;
        const renderSwatches = hasSwatchData(product, option.name);
        const isColorOption = option.name.toLowerCase().includes("color");

        return (
          <fieldset key={option.name} className="space-y-2">
            <legend className="text-on-surface text-sm font-medium">
              {option.name}
              {selectedValue ? `: ${selectedValue}` : ""}
            </legend>
            <div className="flex flex-wrap gap-2" role="group" aria-label={option.name}>
              {option.values.map((variantOption) => {
                const valueName = variantOption.name;
                const registered = register("optionValue", {
                  optionName: option.name,
                  value: valueName,
                });
                const isCrossProduct = variantOption.handle !== product.handle;
                const linkTarget = variantUrl(
                  product,
                  variantOption.selectedOptions,
                  variantOption.handle,
                  baseParams,
                );
                const soldOut = !variantOption.available;
                const testId = isColorOption ? "color-swatch" : undefined;
                const swatch = renderSwatches ? swatches.get(`${option.name}:${valueName}`) : null;
                const swatchStyle = swatch?.imageUrl
                  ? { backgroundImage: `url("${swatch.imageUrl}")` }
                  : { backgroundColor: swatch?.color ?? undefined };

                const className = renderSwatches
                  ? `min-h-touch-target min-w-touch-target relative inline-flex cursor-pointer items-center justify-center motion-safe:transition-transform motion-safe:active:scale-[0.93] ${soldOut ? "opacity-50" : ""}`
                  : `option-pill focus-visible:outline-accent motion-safe:transition-[color,background-color,border-color,transform] motion-safe:active:scale-[0.97] ${variantOption.selected ? "is-selected" : ""} ${soldOut ? "opacity-50" : ""}`;
                const content = renderSwatches ? (
                  <>
                    <span
                      className={`swatch-md border-border relative inline-flex items-center justify-center overflow-hidden rounded-full border-2 ring-offset-2 ${variantOption.selected ? "border-interactive" : ""}`}
                      style={swatchStyle}
                    >
                      {variantOption.selected ? (
                        <span className="swatch-scrim absolute inset-0" />
                      ) : null}
                      {soldOut ? (
                        <svg
                          className="absolute inset-0 h-full w-full"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <line x1="4" y1="4" x2="20" y2="20" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="sr-only">
                      {valueName}
                      {soldOut ? " (Sold out)" : ""}
                    </span>
                  </>
                ) : (
                  `${valueName}${soldOut ? " (Sold out)" : ""}`
                );

                if (!isCrossProduct && !variantOption.exists) {
                  return (
                    <button
                      key={valueName}
                      type="button"
                      disabled
                      className={className}
                      aria-label={renderSwatches ? valueName : undefined}
                      aria-pressed={variantOption.selected}
                      data-testid={testId}
                    >
                      {content}
                    </button>
                  );
                }

                // Every selectable value is an <a> whichever product it belongs to. The
                // activated value flips from cross-product to same-product after the
                // navigation, and a change of element type there would remount the
                // focused control and drop focus to <body>.
                return (
                  <Link
                    key={valueName}
                    to={toRouterLocation(linkTarget)}
                    replace={!isCrossProduct}
                    preventScrollReset
                    className={className}
                    aria-label={renderSwatches ? valueName : undefined}
                    aria-current={variantOption.selected ? "true" : undefined}
                    data-testid={testId}
                    onClick={
                      isCrossProduct
                        ? undefined
                        : (event) => {
                            if (!isPlainActivation(event)) return;
                            registered.onClick();
                            // onSelect has already navigated with the provider's replace
                            // and revalidation settings. Letting Link navigate too would
                            // refetch the loader that a resolved selection just skipped.
                            event.preventDefault();
                          }
                    }
                  >
                    {content}
                  </Link>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

// Storefront API quantities are GraphQL Ints, so a bigger number fails the cart mutation outright.
const MAX_GRAPHQL_INT = 2_147_483_647;

function QuantitySelector({
  quantity,
  setQuantity,
}: {
  quantity: number;
  setQuantity: (quantity: number) => void;
}) {
  const { register } = useProductForm();
  const toQuantity = (value: number) => sanitizeQuantity(value, { max: MAX_GRAPHQL_INT });

  return (
    <div className="shrink-0">
      <label className="text-on-surface mb-2 block text-sm font-medium" htmlFor="quantity">
        Quantity
      </label>
      <div
        className="quantity-selector-outlined rounded-input inline-flex items-center"
        data-testid="quantity-stepper"
      >
        <button
          type="button"
          className="text-on-surface-secondary hover:text-on-surface inline-flex size-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-[color,transform] motion-safe:active:scale-[0.90]"
          aria-label="Decrease quantity"
          onClick={() => setQuantity(toQuantity(quantity - 1))}
          disabled={quantity <= 1}
        >
          <img src="/icons/icon-minus.svg" alt="" className="size-4" aria-hidden="true" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          id="quantity"
          {...register("quantity", { value: quantity })}
          className="text-on-surface h-11 w-12 rounded-none border-0 bg-transparent p-0 text-center text-sm"
          aria-label="Quantity"
          onChange={(event) =>
            setQuantity(toQuantity(Number.parseInt(event.currentTarget.value, 10)))
          }
        />
        <button
          type="button"
          className="text-on-surface-secondary hover:text-on-surface inline-flex size-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-[color,transform] motion-safe:active:scale-[0.90]"
          aria-label="Increase quantity"
          onClick={() => setQuantity(toQuantity(quantity + 1))}
        >
          <img src="/icons/icon-plus.svg" alt="" className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

type GiftWrap = Route.ComponentProps["loaderData"]["giftWrap"];

const GIFT_WRAP_KEY = "Premium gift wrap";

function AddToCart({
  product,
  quantity,
  setQuantity,
  selectedVariant,
  giftWrap,
}: {
  product: ProductData;
  quantity: number;
  setQuantity: (quantity: number) => void;
  selectedVariant: ProductVariant | null;
  giftWrap: GiftWrap;
}) {
  const { options, register, formProps, errors, pending } = useProductForm();
  const addable = canAddToCart(product, options);
  const buttonText = addable ? "Add to basket" : selectedVariant ? "Sold out" : "Select options";
  const [wrap, setWrap] = useState(false);

  return (
    <>
      <form
        {...formProps({
          afterSubmit: () => {
            // The gift wrap is its own Shopify product, added alongside the gift.
            if (wrap && giftWrap) {
              void window.Shopify?.actions?.updateCart?.({
                lines: [{ merchandiseId: giftWrap.id, quantity }],
              });
            }
            openCartDrawer();
          },
        })}
      >
        <div className="gift">
          <h3>Every gift arrives</h3>
          <ul>
            <li>Gift-ready, in considered packaging</li>
            <li>With its story card</li>
            <li>With your message, added once in your basket</li>
          </ul>
          {giftWrap ? (
            <div className="wrapline">
              <label className="check">
                <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />
                <b>Add premium gift wrap, {formatPrice(giftWrap.price)}</b>
              </label>
              <span className="info">
                <button type="button" aria-label="About premium gift wrap" aria-describedby="wrap-tip">
                  i
                </button>
                <span className="tip" role="tooltip" id="wrap-tip">
                  <img src="/img/gift-wrap-sm.jpg" alt="Handsel House gift wrap: teal paper bags with tissue, a cotton ribbon and a handwritten note" loading="lazy" />
                  <span>
                    Packed in our teal paper bag with tissue and a cotton ribbon. Your message is
                    written on the card by hand.
                  </span>
                </span>
              </span>
            </div>
          ) : null}
        </div>
        {wrap && giftWrap ? (
          <input type="hidden" {...register("attributeValue", { key: GIFT_WRAP_KEY, value: "Yes" })} />
        ) : null}
        <div className="mt-6 flex items-center gap-4">
          <QuantitySelector quantity={quantity} setQuantity={setQuantity} />
        </div>
        <input type="hidden" {...register("merchandiseId", {})} />
        <button
          {...register("addToCart", {})}
          className="btn"
          disabled={!addable || pending}
          data-testid="add-to-cart"
        >
          {buttonText}
        </button>
        <p className="reassure">Send it to yourself or straight to them. No pop-ups, no countdowns.</p>
      </form>
      {selectedVariant ? (
        <div className="mt-3">
          <ShopPayButton
            variants={[{ id: selectedVariant.id, quantity }]}
            disabled={!addable || pending}
            width="100%"
            borderRadius="999px"
          />
        </div>
      ) : null}
      {[...errors.userErrors, ...errors.warnings, ...errors.networkErrors].length ? (
        <div className="mt-3 grid gap-1 text-sm" role="alert">
          {errors.userErrors.map((error) => (
            <p key={error.message} className="text-critical">
              {error.message}
            </p>
          ))}
          {errors.warnings.map((warning) => (
            <p key={warning.message} className="text-warning">
              {warning.message}
            </p>
          ))}
          {errors.networkErrors.map((error) => (
            <p key={error.message} className="text-critical">
              {error.message}
            </p>
          ))}
        </div>
      ) : null}
    </>
  );
}

function ProductInfo({
  product,
  story,
  selectedVariant,
  giftWrap,
}: {
  product: ProductData;
  story: ProductStory | null;
  selectedVariant: ProductVariant | null;
  giftWrap: GiftWrap;
}) {
  const [quantity, setQuantity] = useState(1);
  const maker = story?.maker?.name ?? product.vendor;

  return (
    <div className="buy">
      {maker ? (
        <p className="eyebrow">
          {maker}
          {story?.maker?.place ? ` · ${story.maker.place}` : ""}
        </p>
      ) : null}
      <h1>{product.title}</h1>
      <p className="one">{story?.sub ?? product.description}</p>
      <div className="price">
        <PriceBlock product={product} selectedVariant={selectedVariant} />
      </div>
      <InventoryHint selectedVariant={selectedVariant} />
      <span className="sr-only" aria-live="polite" id="inventory-status" />
      <div data-product-form>
        <span className="sr-only" aria-live="polite" data-add-to-cart-status />
        <VariantOptions product={product} />
        <AddToCart
          product={product}
          quantity={quantity}
          setQuantity={setQuantity}
          selectedVariant={selectedVariant}
          giftWrap={giftWrap}
        />
      </div>
    </div>
  );
}

function ProductPageContent({
  product,
  story,
  giftWrap,
}: {
  product: ProductData;
  story: ProductStory | null;
  giftWrap: GiftWrap;
}) {
  const { selectedVariant } = useProductForm();

  return (
    <div className="wrap">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to="/collections/all">The collection</Link> /{" "}
        {product.title}
      </nav>
      <div className="pd">
        <ProductGallery product={product} selectedVariant={selectedVariant} maker={story?.maker} />
        <ProductInfo
          product={product}
          story={story}
          selectedVariant={selectedVariant}
          giftWrap={giftWrap}
        />
      </div>
    </div>
  );
}

/** The editorial half of the page, from Sanity. Each block shows only when it has content. */
function ProductStorySections({ product, story }: { product: ProductData; story: ProductStory }) {
  const maker = story.maker;
  const taleImage = product.images.nodes[1] ?? product.images.nodes[0];
  return (
    <>
      {story.intro || story.featureBenefits?.length ? (
        <section className="sec tight leadsec">
          <div className="wrap lead">
            <div>
              <p className="eyebrow">In short</p>
              {story.intro ? <p className="in">{story.intro}</p> : null}
            </div>
            {story.featureBenefits?.length ? (
              <div>
                <p className="eyebrow">Why you'll love it</p>
                <ul className="fb">
                  {story.featureBenefits.map((f) => (
                    <li key={f._key ?? f.feature}>
                      <b>{f.feature}</b>
                      <span>{f.benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {story.story?.length ? (
        <section className="sec">
          <div className="wrap tale">
            <div>
              {taleImage ? (
                <img
                  src={`${taleImage.url}${taleImage.url.includes("?") ? "&" : "?"}width=900`}
                  alt={taleImage.altText ?? product.title}
                  loading="lazy"
                />
              ) : null}
            </div>
            <div>
              <p className="eyebrow">The story</p>
              {story.headline ? <h2 style={{ margin: "10px 0 22px" }}>{story.headline}</h2> : null}
              {story.story.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {story.livingWithIt || story.specs?.length || story.provenance?.length ? (
        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap two">
            <div>
              <h2>Living with it</h2>
              {story.livingWithIt ? <p>{story.livingWithIt}</p> : null}
              {story.specs?.length ? (
                <dl className="specs">
                  {story.specs.map((sp) => (
                    <div key={sp._key ?? sp.label}>
                      <dt>{sp.label}</dt>
                      <dd>{sp.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
            {story.provenance?.length ? (
              <div>
                <h2>Where it comes from</h2>
                <table className="prov">
                  <tbody>
                    {story.provenance.map((row) => (
                      <tr
                        key={row._key ?? row.label}
                        className={/^Not|Honest/.test(row.label) ? "gap" : undefined}
                      >
                        <th scope="row">{row.label}</th>
                        <td>{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="note">
                  We publish what we know and what we do not. If a row says ‘not published’ or ‘not
                  yet confirmed’, we are still asking.
                </p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {maker && (maker.story?.length || maker.bio) ? (
        <section className="sec brand">
          <div className="wrap">
            {maker.photo ? (
              <figure className="mphoto">
                <img src={`${maker.photo}?w=800`} alt={maker.photoAlt ?? maker.name} loading="lazy" />
                {maker.photoCredit ? <figcaption>Photo: {maker.photoCredit}</figcaption> : null}
              </figure>
            ) : (
              <div className="maker" style={{ border: 0, padding: 0, background: "none", display: "block" }}>
                <div className="ini" aria-hidden="true">
                  {maker.name.replace(/^The /, "")[0]}
                </div>
              </div>
            )}
            <div>
              <p className="eyebrow">
                The maker's story{maker.place ? ` · ${maker.place}` : ""}
              </p>
              <h2>{maker.slug ? <Link to={`/makers/${maker.slug}`}>{maker.name}</Link> : maker.name}</h2>
              {(maker.story?.length ? maker.story : [maker.bio ?? ""]).map((t) => (
                <p key={t}>{t}</p>
              ))}
              <p style={{ margin: 0 }}>
                {maker.url ? (
                  <>
                    <a href={maker.url} target="_blank" rel="noopener noreferrer">
                      Visit {maker.name}
                    </a>{" "}
                    ·{" "}
                  </>
                ) : null}
                <Link to="/makers">All our makers</Link>
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {story.why ? (
        <section className="sec why">
          <div className="wrap">
            <p className="eyebrow">A note from Sam</p>
            <p>{story.why}</p>
            <Signature />
          </div>
        </section>
      ) : null}

      {story.credentials?.length ? (
        <section className="sec tight">
          <div className="wrap">
            <p className="eyebrow">What we can vouch for</p>
            <h2 style={{ marginTop: 8 }}>Facts, with their source</h2>
            <div className="cred">
              {story.credentials.map((c) => (
                <div key={c._key ?? c.claim}>
                  <b>{c.claim}</b>
                  <small>Source: {c.source}</small>
                </div>
              ))}
            </div>
            <p className="note">
              Customer reviews will appear here once real customers have written them. We will not
              invent any.
            </p>
          </div>
        </section>
      ) : null}

      <section className="sec band">
        <div className="wrap" style={{ display: "block" }}>
          <div style={{ maxWidth: 720 }}>
            <p className="eyebrow" style={{ color: "#E9B7A3" }}>
              Giving it
            </p>
            <h2>Wrapped, with its story, ready to give</h2>
            <p style={{ marginTop: 16 }}>
              Your gift arrives protected and presented, with no more packaging than it needs.
              Inside is this story card for the person you are giving to.
            </p>
          </div>
          <img
            className="wrapshot"
            src="/img/gift-wrap.jpg"
            alt="Handsel House gift wrap: teal paper bags with tissue, a cotton ribbon and a handwritten note"
            width={1536}
            height={1024}
            loading="lazy"
          />
          <div style={{ marginTop: 30 }}>
            <StoryNote
              open
              handle={product.handle}
              productTitle={product.title}
              intro={story.intro}
              makerLine={maker?.story?.[0]}
            />
          </div>
        </div>
      </section>

      {story.faqs?.length ? (
        <section className="sec">
          <div className="wrap two">
            <div className="faq">
              <h2>Questions</h2>
              {story.faqs.map((f) => (
                <details key={f._key ?? f.question}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
            <div />
          </div>
        </section>
      ) : null}
    </>
  );
}

function ProductJsonLd({ product, story }: { product: ProductData; story: ProductStory | null }) {
  const variant = product.selectedOrFirstAvailableVariant;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: story?.sub ?? product.description,
    image: product.images.nodes.map((i) => i.url),
    brand: { "@type": "Brand", name: story?.maker?.name ?? product.vendor },
    offers: {
      "@type": "Offer",
      price: (variant?.price ?? product.priceRange.minVariantPrice).amount,
      priceCurrency: (variant?.price ?? product.priceRange.minVariantPrice).currencyCode,
      availability: variant?.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
    />
  );
}

export default function ProductRoute({ loaderData }: Route.ComponentProps) {
  const { product, story, giftWrap, relatedProducts, relatedSummaries } = loaderData;
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <ProductProvider
      product={product}
      onSelect={(result) => {
        const url = toRouterLocation(
          variantUrl(
            product,
            result.selectedOptions,
            result.selectedVariant?.product?.handle,
            new URLSearchParams(location.search),
          ),
        );
        void navigate(url, {
          replace: true,
          preventScrollReset: true,
          ...(result.status === "resolved" ? { defaultShouldRevalidate: false } : {}),
        });
      }}
    >
      <ProductViewedTracker product={product} />
      <ProductJsonLd product={product} story={story} />
      <main className="flex-1" id="main-content" tabIndex={-1}>
        <ProductView product={product} context="page" className="block">
          <ProductPageContent product={product} story={story} giftWrap={giftWrap} />
        </ProductView>
        {story ? <ProductStorySections product={product} story={story} /> : null}
        {relatedProducts.length ? (
          <section className="sec">
            <div className="wrap">
              <p className="eyebrow">You might also like</p>
              <h2 style={{ margin: "8px 0 30px" }}>More with a story</h2>
              <div className="pgrid">
                {relatedProducts.map((p) => (
                  <GiftTile
                    key={p.id}
                    product={p}
                    summary={relatedSummaries[p.handle]}
                    vendor={p.vendor}
                  />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </ProductProvider>
  );
}
