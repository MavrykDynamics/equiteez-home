/**
 * Security headers for HTML responses, set in entry.server.tsx.
 *
 * Cloudflare Pages applies `public/_headers` to static files only, never to
 * responses from Functions (every page here is server-rendered by one), so
 * the same fixed headers live in both places: keep them in step.
 *
 * The Content Security Policy is report-only for now (plan 4.4): it logs what
 * it would block without blocking it. Scripts need the per-request nonce or
 * come from our own origin, Google Tag Manager (after consent), Cloudflare
 * Web Analytics or Cloudflare's bot check on the lead forms (Turnstile, which
 * also runs in a frame). The Google hosts follow Google's CSP guide for Analytics 4.
 */

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

const GOOGLE_HOSTS =
  "https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";

const TURNSTILE_HOST = "https://challenges.cloudflare.com";

export function contentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://*.googletagmanager.com https://static.cloudflareinsights.com ${TURNSTILE_HOST}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    `img-src 'self' data: ${GOOGLE_HOSTS}`,
    `connect-src 'self' ${GOOGLE_HOSTS} https://cloudflareinsights.com`,
    `frame-src 'self' ${TURNSTILE_HOST}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** A fresh base64 nonce for one response. */
export function createNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}
