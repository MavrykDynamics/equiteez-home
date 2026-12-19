/**
 * Cookie consent state, shared by the server (root loader) and the browser.
 * Same cookie name and values as the CEO's site, so returning visitors keep
 * their choice. No imports: unit-tested with `node --test`.
 */

export type Consent = "essential" | "all";

export const CONSENT_COOKIE = "eqz_consent";

/** About six months, as on the CEO's site (182 days). */
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 182;

const CONSENT_PATTERN = new RegExp(
  `(?:^|;\\s*)${CONSENT_COOKIE}=(essential|all)(?:;|$)`
);

/**
 * The stored choice from a `Cookie` header or `document.cookie`, or `null`
 * when there is none. Strict: any other value counts as no choice.
 */
export function parseConsent(cookieHeader: string | null | undefined) {
  const match = (cookieHeader ?? "").match(CONSENT_PATTERN);
  return match ? (match[1] as Consent) : null;
}

/** The `document.cookie` assignment that stores a choice. */
export function serializeConsentCookie(consent: Consent, secure: boolean) {
  return `${CONSENT_COOKIE}=${consent}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/**
 * Google cookies cleared when consent is withdrawn: `_ga`, `_ga_<id>`,
 * `_gid`, `_gat…` and the ads `_gcl…` (the same prefixes as the CEO's site).
 */
export function isAnalyticsCookie(name: string) {
  return /^(_ga|_gid|_gcl)/.test(name);
}

/** Names of the analytics cookies in a `document.cookie` string. */
export function analyticsCookieNames(cookieString: string) {
  return cookieString
    .split(";")
    .map((part) => part.split("=")[0].trim())
    .filter(isAnalyticsCookie);
}
