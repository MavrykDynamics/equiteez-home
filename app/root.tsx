import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
  useRouteLoaderData,
} from "@remix-run/react";
import { json, type LinksFunction } from "@remix-run/cloudflare";
import { useEffect } from "react";
import stylesheet from "~/styles/index.css?url";
import phoneStylesheet from "~/styles/phone.css?url";
import ToasterProvider from "./providers/ToasterProvider/toaster.provider";
import { ToasterMessages } from "./providers/ToasterProvider/components/ToasterMessages";
import { ErrorPageTemp } from "./templates/ErrorPageTemp/ErrorPageTemp";
import {
  errorDescDefaultText,
  errorDescDefaultTextWhenError,
  errorHeaderDefaultText,
  errorHeaderDefaultTextWhenError,
} from "./providers/ToasterProvider/toaster.provider.const";

const FONT_URL = "/fonts/InstrumentSans/InstrumentSans-variable.woff2";

export const links: LinksFunction = () => [
  {
    rel: "preload",
    as: "font",
    href: FONT_URL,
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  { rel: "preload", as: "style", href: stylesheet },
  { rel: "stylesheet", href: stylesheet },
];

export const loader = async () => {
  return json({
    googleTagManagerId: process.env.GOOGLE_TAG_MANAGER_ID ?? null,
  });
};

export function Layout({ children }: { children: React.ReactNode }) {
  // useRouteLoaderData (not useLoaderData): Layout also wraps the error
  // boundary, where useLoaderData throws.
  const { googleTagManagerId } =
    useRouteLoaderData<typeof loader>("root") ?? {};

  // The stock GTM snippet inserts a <script> before the first <script> in the
  // document. Running it before hydration shifts the DOM React is hydrating, so
  // it is injected verbatim only after hydration.
  useEffect(() => {
    if (!googleTagManagerId || document.getElementById("gtm-script")) return;

    const script = document.createElement("script");
    script.id = "gtm-script";
    script.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer',${JSON.stringify(googleTagManagerId)});`;
    document.head.appendChild(script);
  }, [googleTagManagerId]);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        {/* The shared phone layer goes after every route stylesheet so phone
            overrides always win over page styles, as in the design. */}
        <link rel="stylesheet" href={phoneStylesheet} />
      </head>

      <body>
        {googleTagManagerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${googleTagManagerId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        )}
        <div id="root">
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
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// Scroll on navigation is left to Remix's <ScrollRestoration />: new pages
// start at the top, back/forward restores the position, and `/#id` links
// scroll the target into view below the fixed header (`scroll-padding-top`).
export default function App() {
  return <Outlet />;
}

/** catch server errors ************************** */
export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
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
