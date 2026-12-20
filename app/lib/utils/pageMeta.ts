import type { MetaDescriptor } from "@remix-run/cloudflare";

import type { SitePage } from "./sitePages";

/** One structured-data block (schema.org JSON-LD). */
export type JsonLd = Record<string, unknown>;

/** A page from SITE_PAGES, plus its structured data if it has any. */
export type PageMetaInput = Pick<
  SitePage,
  "description" | "indexed" | "title" | "url"
> & {
  /** Structured data for this page (FAQ, organisation, service...). */
  jsonLd?: JsonLd | readonly JsonLd[];
};

/**
 * The share card shown when a link is pasted into LinkedIn, X, Telegram...
 * One image for the whole site, served from public/ on the page's own host.
 */
export const SHARE_IMAGE = {
  alt: "Equiteez: own what institutions own. Real estate, private credit, gold and more, with no minimum.",
  height: 630,
  path: "/share-card.jpg",
  width: 1200,
} as const;

export type PageMetaHandle = { jsonLd: readonly JsonLd[] };

/**
 * A page's title, description, real address, share card and structured data,
 * defined together because a route's `meta` replaces its parent's. Use it in
 * a route as:
 *
 *   const page = pageMeta({ ...SITE_PAGES.home, jsonLd });
 *   export const meta = page.meta;
 *   export const handle = page.handle;
 *
 * Title and description go through Remix's `meta`. The JSON-LD goes through
 * the route `handle` and is written by root.tsx with `<` escaped (Remix's own
 * `script:ld+json` does not escape it, so a `</script>` in copy could end
 * the tag early).
 */
export function pageMeta({
  description,
  indexed,
  jsonLd = [],
  title,
  url,
}: PageMetaInput) {
  const blocks: readonly JsonLd[] = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  const image = new URL(SHARE_IMAGE.path, url).href;
  const descriptors: MetaDescriptor[] = [
    { title },
    { content: description, name: "description" },
    { href: url, rel: "canonical", tagName: "link" },
    ...(indexed ? [] : [{ content: "noindex, follow", name: "robots" }]),
    { content: "website", property: "og:type" },
    { content: "Equiteez", property: "og:site_name" },
    { content: title, property: "og:title" },
    { content: description, property: "og:description" },
    { content: url, property: "og:url" },
    { content: image, property: "og:image" },
    { content: String(SHARE_IMAGE.width), property: "og:image:width" },
    { content: String(SHARE_IMAGE.height), property: "og:image:height" },
    { content: SHARE_IMAGE.alt, property: "og:image:alt" },
    { content: "summary_large_image", name: "twitter:card" },
  ];

  return {
    handle: { jsonLd: blocks } satisfies PageMetaHandle,
    meta: () => descriptors,
  };
}

/** JSON for an inline `<script type="application/ld+json">`, with `<` escaped. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** The structured data of the deepest route that has some. */
export function jsonLdFromMatches(
  matches: ReadonlyArray<{ handle?: unknown }>
): readonly JsonLd[] {
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const handle = matches[index].handle as Partial<PageMetaHandle> | undefined;
    if (handle?.jsonLd?.length) return handle.jsonLd;
  }
  return [];
}
