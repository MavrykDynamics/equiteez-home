import { analyticsCookieNames } from "~/lib/utils/consent";
import { pageLocationForAnalytics } from "~/lib/utils/referral";

/**
 * Google Tag Manager, loaded only after the visitor chooses "Accept all"
 * (ConsentProvider). Browser-only: call these from effects and handlers.
 * Never push an email or any form field to the data layer.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const GTM_SCRIPT_ID = "gtm-script";
const GTM_ORIGIN = "https://www.googletagmanager.com";

const ALL_DENIED = {
  ad_personalization: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  analytics_storage: "denied",
} as const;

/** Google's `gtag()`: it must push the `arguments` object, not an array. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

export const isGtmLoaded = () => !!document.getElementById(GTM_SCRIPT_ID);

/**
 * Consent Mode v2 defaults (all four signals denied), then grant
 * `analytics_storage` only (the banner covers analytics, not ads), then load
 * the container as a `src` script (no inline code, for the CSP).
 */
export function loadGtm(containerId: string) {
  if (isGtmLoaded()) return;

  gtag("consent", "default", ALL_DENIED);
  gtag("consent", "update", { analytics_storage: "granted" });
  window.dataLayer?.push({ event: "gtm.js", "gtm.start": Date.now() });

  const script = document.createElement("script");
  script.async = true;
  script.id = GTM_SCRIPT_ID;
  script.src = `${GTM_ORIGIN}/gtm.js?id=${encodeURIComponent(containerId)}`;
  // GTM passes this nonce on to the tags it adds (CSP).
  const nonce =
    document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
  if (nonce) script.nonce = nonce;
  document.head.appendChild(script);
}

/** A page view for a client-side route change (the first page counts on load). */
export function pushPageView() {
  if (!isGtmLoaded()) return;
  window.dataLayer?.push({
    event: "page_view",
    page_location: pageLocationForAnalytics(location.href),
    page_path: location.pathname,
    page_title: document.title,
  });
}

/**
 * "Essential only" after "Accept all": deny every signal and delete Google's
 * cookies on this host and its parent domains. The caller reloads the page so
 * the loaded container is gone.
 */
export function withdrawAnalytics() {
  if (window.dataLayer) gtag("consent", "update", ALL_DENIED);

  const labels = location.hostname.split(".");
  // www.equiteez.com -> www.equiteez.com, equiteez.com (never the bare TLD).
  const domains = labels
    .slice(0, -1)
    .map((_, index) => labels.slice(index).join("."));
  for (const name of analyticsCookieNames(document.cookie)) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${domain}`;
    }
  }
}
