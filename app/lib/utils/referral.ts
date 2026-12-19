/**
 * Referral links and first-visit data, rebuilt from the CEO's site with the
 * same names and validation:
 * - `?ref=` or `?code=` (letters, digits, `_`, `-`, up to 64 characters) goes
 *   to the 90-day `eqz_ref` cookie; the first one wins.
 * - The first page's UTM tags and referring site go to `sessionStorage`
 *   `eqz_land`; values containing `@` are dropped.
 *
 * Unlike his site, both are only held in memory until the visitor chooses
 * "Accept all" (Sam, 2026-12-19); `persistVisit` writes them then. Nothing
 * reads them yet: the lead forms attach them once they are wired.
 *
 * No imports: the pure functions are unit-tested with `node --test`.
 */

export const REF_COOKIE = "eqz_ref";
export const REF_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
export const LANDING_KEY = "eqz_land";

const REF_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const UTM_VALUE_MAX = 100;

export type Landing = { referrer: string; utm: string };

export const isValidReferral = (value: string) => REF_PATTERN.test(value);

/** The referral code in a query string (`?ref=` first, then `?code=`), if valid. */
export function parseReferral(search: string) {
  const params = new URLSearchParams(search);
  const ref = params.get("ref") ?? params.get("code");
  return ref && isValidReferral(ref) ? ref : null;
}

/** The valid referral code already stored in a `document.cookie` string. */
export function readReferralCookie(cookieString: string) {
  const match = cookieString.match(new RegExp(`(?:^|; )${REF_COOKIE}=([^;]*)`));
  if (!match) return null;
  try {
    const ref = decodeURIComponent(match[1]);
    return isValidReferral(ref) ? ref : null;
  } catch {
    return null;
  }
}

export function serializeReferralCookie(ref: string, secure: boolean) {
  return `${REF_COOKIE}=${encodeURIComponent(ref)}; Max-Age=${REF_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/**
 * UTM tags (`utm_source=x; utm_medium=y`) and the referring host, if it is
 * another site. Long values and anything with an `@` (an email) are dropped.
 */
export function buildLanding(
  search: string,
  referrer: string,
  host: string
): Landing {
  const utm = [...new URLSearchParams(search)]
    .filter(
      ([key, value]) =>
        key.startsWith("utm_") &&
        value.length <= UTM_VALUE_MAX &&
        !value.includes("@")
    )
    .map(([key, value]) => `${key}=${value}`)
    .join("; ");

  let referrerHost = "";
  try {
    const url = referrer ? new URL(referrer) : null;
    if (url && url.host !== host) referrerHost = url.host;
  } catch {
    referrerHost = "";
  }

  return { referrer: referrerHost, utm };
}

/* ---------- browser side: hold in memory, write after "Accept all" ---------- */

type PendingVisit = { landing: Landing; ref: string | null };

let pendingVisit: PendingVisit | null = null;

/** Read the landing page's referral and first-visit data into memory, once per page load. */
export function captureVisit() {
  if (pendingVisit) return;
  pendingVisit = {
    landing: buildLanding(location.search, document.referrer, location.host),
    ref: parseReferral(location.search),
  };
}

/** Write what `captureVisit` held. Call only once the visitor chose "Accept all". */
export function persistVisit() {
  if (!pendingVisit) return;
  const { landing, ref } = pendingVisit;

  if (ref && !readReferralCookie(document.cookie)) {
    document.cookie = serializeReferralCookie(
      ref,
      location.protocol === "https:"
    );
  }
  try {
    if (!sessionStorage.getItem(LANDING_KEY)) {
      sessionStorage.setItem(LANDING_KEY, JSON.stringify(landing));
    }
  } catch {
    // Storage blocked: the forms send empty landing data.
  }
}
