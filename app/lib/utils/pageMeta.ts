import type { MetaDescriptor } from "@remix-run/cloudflare";

/** One structured-data block (schema.org JSON-LD). */
export type JsonLd = Record<string, unknown>;

export type PageMetaInput = {
  description: string;
  /** Structured data for this page (FAQ, organisation, service...). */
  jsonLd?: JsonLd | readonly JsonLd[];
  title: string;
};

export type PageMetaHandle = { jsonLd: readonly JsonLd[] };

/**
 * A page's title, description and structured data, defined together because
 * a route's `meta` replaces its parent's. Use it in a route as:
 *
 *   const page = pageMeta({ title, description, jsonLd });
 *   export const meta = page.meta;
 *   export const handle = page.handle;
 *
 * Title and description go through Remix's `meta`. The JSON-LD goes through
 * the route `handle` and is written by root.tsx with `<` escaped (Remix's own
 * `script:ld+json` does not escape it, so a `</script>` in copy could end
 * the tag early).
 */
export function pageMeta({ description, jsonLd = [], title }: PageMetaInput) {
  const blocks: readonly JsonLd[] = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  const descriptors: MetaDescriptor[] = [
    { title },
    { content: description, name: "description" },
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
