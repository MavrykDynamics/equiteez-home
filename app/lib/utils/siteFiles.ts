import { isProductionHost } from "./sitePages";

/**
 * A plain-text site file (robots.txt, sitemap.xml, llms.txt), cached for an
 * hour. On previews it carries the same `noindex` header as the pages.
 */
export function textResponse(
  request: Request,
  body: string,
  type: "application/xml" | "text/plain"
) {
  const headers = new Headers({
    "Cache-Control": "public, max-age=3600",
    "Content-Type": `${type}; charset=utf-8`,
  });
  if (!isProductionHost(new URL(request.url).hostname)) {
    headers.set("X-Robots-Tag", "noindex");
  }
  return new Response(body, { headers });
}
