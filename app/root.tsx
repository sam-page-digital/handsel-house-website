import {
  getHtmlLang,
  handleShopifyRedirects,
  handleShopifyRoutes,
  withStorefrontRateLimit,
} from "@shopify/hydrogen";
import { LocaleProvider, ShopifyScripts } from "@shopify/hydrogen/react";
import { useEffect, type ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useNavigate,
  useRouteLoaderData,
} from "react-router";

import { CartAnalyticsTracker, PageViewedTracker } from "~/components/AnalyticsTrackers";
import { AnnouncementBar } from "~/components/AnnouncementBar";
import { CartDrawer } from "~/components/CartDrawer";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { SearchDrawer } from "~/components/SearchDrawer";
import { CartProvider } from "~/lib/cart";
import { cartHandlers } from "~/lib/cart-handlers";
import { useNonce } from "~/lib/csp";
import { createRequestCustomerAccount, customerAccountContext } from "~/lib/customer-account";
import { envContext } from "~/lib/env";
import { predictiveSearchHandlers } from "~/lib/predictive-search-handlers";
import { loadRootLayout } from "~/lib/root-layout";
import { routeTemplates } from "~/lib/route-templates";
import { toRoutedRequest } from "~/lib/routed-request";
import { createEphemeralSessionManager } from "~/lib/session";
import { analyticsConsent, resolveShopIdentity } from "~/lib/shop";
import { createRequestStorefrontClient, storefrontClientContext } from "~/lib/storefront";
import { cacheContext, waitUntilContext } from "~/lib/worker-context";

import type { Route } from "./+types/root";
import type { loader as cartLoader } from "./routes/cart";

import appStylesHref from "./app.css?url";

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: appStylesHref },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export const middleware: Route.MiddlewareFunction[] = [
  async ({ context, request: rawRequest, url }, next) => {
    const request = toRoutedRequest(rawRequest, url);
    const env = context.get(envContext);
    const storefrontClient = createRequestStorefrontClient(
      request,
      env,
      context.get(cacheContext),
      context.get(waitUntilContext),
    );
    const requestContext = storefrontClient.requestContext;
    const customerAccount = await createRequestCustomerAccount(request, env, requestContext);
    const sessionManager =
      customerAccount?.customerAccount.sessionManager ?? createEphemeralSessionManager(request);

    const shopifyRoute = handleShopifyRoutes({
      request,
      requestContext,
      sessionManager,
      storefrontClient,
      routeTemplates,
      rateLimitHandling: "response",
      handlers: customerAccount
        ? [cartHandlers, predictiveSearchHandlers, customerAccount.handlers]
        : [cartHandlers, predictiveSearchHandlers],
    });

    if (shopifyRoute) return shopifyRoute;

    context.set(storefrontClientContext, storefrontClient);
    context.set(customerAccountContext, customerAccount?.customerAccount ?? null);

    const response = await next();
    const sessionHeaders = new Headers((await sessionManager.commit?.()) ?? undefined);
    for (const [name, value] of sessionHeaders) response.headers.append(name, value);
    if (response.status === 404) {
      const redirect = await handleShopifyRedirects({
        request,
        storefrontClient,
        routeTemplates,
      });

      if (redirect) return redirect;
    }

    requestContext.applyResponseHeaders(response.headers, response.status);
    return response;
  },
];

export const loader = withStorefrontRateLimit(async ({ context }: Route.LoaderArgs) => {
  const env = context.get(envContext);
  const storefrontClient = context.get(storefrontClientContext);
  const layout = await loadRootLayout(storefrontClient);

  return {
    shopInfo: layout.shopInfo,
    shopIdentity: resolveShopIdentity(env, layout.shopId),
    currency: layout.currency,
    locale: storefrontClient.locale,
  };
});

export function Layout({ children }: { children: ReactNode }) {
  const nonce = useNonce();
  const navigate = useNavigate();
  // Absent when the root loader failed (error page only).
  const rootData = useRouteLoaderData<typeof loader>("root");

  return (
    <html lang={rootData ? getHtmlLang(rootData.locale.language) : "en"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {rootData ? (
          <ShopifyScripts
            nonce={nonce}
            i18n={{ ...rootData.locale, currency: rootData.currency }}
            shop={rootData.shopIdentity.scriptShop}
            analytics={{ channel: rootData.shopIdentity.analyticsShop.channel }}
            shopifyAnalytics={rootData.shopIdentity.shopifyAnalytics}
            consent={analyticsConsent}
            navigate={navigate}
            routes={routeTemplates}
          />
        ) : null}
        <meta name="theme-color" content="#F6EEE3" />
        <Meta />
        <Links />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }}
        />
      </head>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main-content"
          className="focus-visible:bg-interactive focus-visible:text-interactive-text sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded focus-visible:px-4 focus-visible:py-2"
        >
          Skip to content
        </a>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  // Only /cart reads the cart on the server, so other routes don't mark their responses as
  // personalized. Everywhere else the provider loads the cart in the browser.
  const cartRoute = useRouteLoaderData<typeof cartLoader>("routes/cart");

  return (
    // Keeps cart and predictive search requests under the locale's path prefix once the i18n
    // definition in `lib/shop.ts` serves more than one locale.
    <LocaleProvider locale={loaderData.locale}>
      <CartProvider initialData={cartRoute?.cartData}>
        <NightMode />
        <PageViewedTracker />
        <CartAnalyticsTracker />
        <AnnouncementBar />
        <Header shopInfo={loaderData.shopInfo} />
        <Outlet />
        <Footer shopInfo={loaderData.shopInfo} />
        <CartDrawer />
        <SearchDrawer />
      </CartProvider>
    </LocaleProvider>
  );
}

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Handsel House",
  url: "https://www.handselhouse.com",
  logo: "https://www.handselhouse.com/img/logo-teal.png",
  slogan: "Meaningful gifts for people who already have everything",
  founder: { "@type": "Person", name: "Sam Page", url: "https://www.sam-page.com" },
};

/** Paper for choosing, deep teal for giving: pages about giving turn to evening. */
const NIGHT_PATHS = new Set(["/gifting", "/cart"]);
function NightMode() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.body.classList.toggle("night", NIGHT_PATHS.has(pathname));
  }, [pathname]);
  return null;
}

const STATUS_COPY: Partial<Record<number, { message: string; details: string }>> = {
  404: { message: "404", details: "The requested page could not be found." },
  429: { message: "Too many requests", details: "Please try again later." },
};

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    const copy = STATUS_COPY[error.status];
    message = copy?.message ?? "Error";
    details = copy?.details ?? (error.statusText || details);
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="wrap sec w-full flex-1"
    >
      <h1 className="type-display text-on-surface">{message}</h1>
      <p className="text-on-surface-secondary mt-4">{details}</p>
      {stack ? (
        <pre className="border-border mt-6 w-full overflow-x-auto rounded border p-4 text-sm">
          <code>{stack}</code>
        </pre>
      ) : null}
    </main>
  );
}
