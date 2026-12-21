import {
  isRouteErrorResponse,
  Links,
  type Location,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useMatches,
  useRouteError,
  useRouteLoaderData,
} from "@remix-run/react";
import {
  json,
  type LinksFunction,
  type LoaderFunctionArgs,
  type MetaFunction,
} from "@remix-run/cloudflare";
import stylesheet from "~/styles/index.css?url";
import phoneStylesheet from "~/styles/phone.css?url";
import { RCookieBanner } from "./layouts/RCookieBanner";
import { RMailFallback } from "./layouts/RMailFallback";
import { RPopups } from "./layouts/RPopups";
import { parseConsent } from "./lib/utils/consent";
import { useNonce } from "./lib/utils/nonce";
import { jsonLdFromMatches, serializeJsonLd } from "./lib/utils/pageMeta";
import { ConsentProvider } from "./providers/ConsentProvider/ConsentProvider";
import ToasterProvider from "./providers/ToasterProvider/toaster.provider";
import { ToasterMessages } from "./providers/ToasterProvider/components/ToasterMessages";
import { ErrorPageTemp } from "./templates/ErrorPageTemp/ErrorPageTemp";
import {
  errorDescDefaultText,
  errorDescDefaultTextWhenError,
  errorHeaderDefaultText,
  errorHeaderDefaultTextWhenError,
} from "./providers/ToasterProvider/toaster.provider.const";

/** The brand fonts' most used files: body text and headings. */
const FONT_PRELOADS = [
  { href: "/fonts/Inter/Inter-Regular.woff2", type: "font/woff2" },
  { href: "/fonts/GeneralSans/GeneralSans-Medium.woff", type: "font/woff" },
];

export const links: LinksFunction = () => [
  ...FONT_PRELOADS.map((font) => ({
    rel: "preload",
    as: "font",
    crossOrigin: "anonymous" as const,
    ...font,
  })),
  { rel: "preload", as: "style", href: stylesheet },
  { rel: "stylesheet", href: stylesheet },
];

/**
 * The visitor's cookie choice (so the banner is server-rendered only when
 * there is none) and the GTM container. The container comes from the
 * Cloudflare runtime vars, which set it for production only (wrangler.toml),
 * so previews and local dev never load GTM.
 */
export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const runtimeEnv = context.cloudflare?.env as
    | Record<string, unknown>
    | undefined;
  const runtimeGtmId = runtimeEnv?.GOOGLE_TAG_MANAGER_ID;
  const siteKey = runtimeEnv?.TURNSTILE_SITE_KEY;

  return json({
    consent: parseConsent(request.headers.get("Cookie")),
    googleTagManagerId:
      typeof runtimeGtmId === "string" && runtimeGtmId ? runtimeGtmId : null,
    // Cloudflare's bot check on the lead forms (public by design).
    turnstileSiteKey: typeof siteKey === "string" && siteKey ? siteKey : null,
  });
};

/** The page's structured data (pageMeta), with `<` escaped. */
function JsonLdScripts() {
  const jsonLd = jsonLdFromMatches(useMatches());

  return (
    <>
      {jsonLd.map((block) => {
        const json = serializeJsonLd(block);
        return (
          <script
            dangerouslySetInnerHTML={{ __html: json }}
            key={json}
            type="application/ld+json"
          />
        );
      })}
    </>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  // useRouteLoaderData (not useLoaderData): Layout also wraps the error
  // boundary, where useLoaderData throws.
  const { consent = null, googleTagManagerId = null } =
    useRouteLoaderData<typeof loader>("root") ?? {};
  const nonce = useNonce();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <JsonLdScripts />
        <Links />
        {/* The shared phone layer goes after every route stylesheet so phone
            overrides always win over page styles, as in the design. */}
        <link rel="stylesheet" href={phoneStylesheet} />
      </head>

      <body>
        <div id="root">
          <ConsentProvider gtmId={googleTagManagerId} initialConsent={consent}>
            <ToasterProvider
              maintance={process.env.REACT_APP_MAINTANCE_MODE === "on"}
            >
              {/* <AppProvider> */}
              {/* <ApolloProvider> */}
              {/* <DipdupProvider>
                  <CurrencyProvider
                    fiatToTezos={fiatToTezos}
                    usdToToken={usdToToken}
                  >
                    <TokensProvider
                      initialTokens={tokens}
                      initialTokensMetadata={tokensMetadata}
                    >
                      <MarketsProvider>
                        <DexProvider> */}
              {/* <AppGlobalLoader>{children}</AppGlobalLoader> */}
              {children}
              {/* </DexProvider>
                      </MarketsProvider>
                    </TokensProvider>
                  </CurrencyProvider> */}
              {/* </DipdupProvider> */}
              {/* </ApolloProvider> */}
              {/* </AppProvider> */}
              <ToasterMessages />
            </ToasterProvider>
            <RCookieBanner />
            <RPopups />
            <RMailFallback />
          </ConsentProvider>
        </div>
        <ScrollRestoration getKey={scrollKey} nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

// Same-page links (`#id`) leave no key of their own, so Remix filed them all
// under "default" and, from the second one on, put the page back where the last
// one started. A key it has never seen makes it scroll to the `#id` instead.
const scrollKey = ({ hash, key }: Location) =>
  key === "default" && hash ? Math.random().toString(32).slice(2) : key;

// Scroll on navigation is left to Remix's <ScrollRestoration />: new pages
// start at the top, back/forward restores the position, and `/#id` links
// scroll the target into view below the fixed header (`scroll-padding-top`).
export default function App() {
  return <Outlet />;
}

/** A tab title for the error pages; real pages set their own meta. */
export const meta: MetaFunction = ({ error }) => {
  if (!error) return [];
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  return [
    {
      title: isNotFound
        ? "Page not found | Equiteez"
        : "Something went wrong | Equiteez",
    },
    { name: "robots", content: "noindex" },
  ];
};

/** catch server errors ************************** */
export function ErrorBoundary() {
  const error = useRouteError();

  // A missing page; any other thrown response is an error like the rest.
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <ErrorPageTemp
        headerText={errorHeaderDefaultText}
        descText={errorDescDefaultText}
        type="router"
      />
    );
  }

  return (
    <ErrorPageTemp
      headerText={errorHeaderDefaultTextWhenError}
      descText={errorDescDefaultTextWhenError}
      type="fatal"
    />
  );
}
