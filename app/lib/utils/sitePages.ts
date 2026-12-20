/**
 * The site's public pages, in one list: each page's meta tags (pageMeta),
 * the sitemap, robots.txt and llms.txt are all built from it, so they
 * cannot drift apart. No imports, so the tests can load it in plain Node.
 */

/** The one real address of the site. Previews and other hosts point here. */
export const SITE_ORIGIN = "https://equiteez.com";

/** Hosts that serve the real site. Anything else is a preview or local copy. */
const PRODUCTION_HOSTS = new Set(["equiteez.com", "www.equiteez.com"]);

export type SitePage = {
  description: string;
  /** False keeps the page out of search engines, the sitemap and llms.txt. */
  indexed: boolean;
  /** Short name for lists (llms.txt). */
  name: string;
  /** The path on the site, starting with `/`. */
  path: string;
  title: string;
  /** The page's full real address (canonical). */
  url: string;
};

const page = (entry: Omit<SitePage, "url">): SitePage => ({
  ...entry,
  url: entry.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${entry.path}`,
});

export const SITE_PAGES = {
  home: page({
    description:
      "Invest in real estate, private credit, gold and more. No minimum. Earn monthly in USDT and sell any hour on a 24/7 orderbook.",
    indexed: true,
    name: "Home",
    path: "/",
    title: "Equiteez | Invest in real-world assets, no minimum",
  }),
  tokenize: page({
    description:
      "Tokenize real estate, private credit, gold and more. Raise capital from investors worldwide and keep control. No upfront platform fee.",
    indexed: true,
    name: "Tokenize an asset",
    path: "/tokenize",
    title: "Tokenize real estate and other assets | Equiteez",
  }),
  security: page({
    description:
      "Non-custodial wallets, CertiK-audited contracts and ring-fenced assets. Equiteez never holds your funds.",
    indexed: true,
    name: "Security",
    path: "/security",
    title: "Security: non-custodial by design | Equiteez",
  }),
  affiliates: page({
    description:
      "Share one link and earn from every trade the users you bring make on the Equiteez secondary market. Paid in USDT and RWA tokens.",
    indexed: true,
    name: "Affiliate program",
    path: "/affiliates",
    title: "Affiliate program: earn from every trade | Equiteez",
  }),
  about: page({
    description:
      "Equiteez is a tokenization platform for yield-bearing real-world assets, built and operated by Mavryk Dynamics on Mavryk Network.",
    indexed: true,
    name: "About",
    path: "/about",
    title: "About: real assets, open to everyone | Equiteez",
  }),
  // Kept out of search while it is a first draft for legal review.
  risk: page({
    description:
      "The main risks of investing in tokenized real-world assets on Equiteez: loss of capital, income that is not guaranteed, liquidity, technology and regulation.",
    indexed: false,
    name: "Risk disclosure",
    path: "/risk",
    title: "Risk disclosure | Equiteez",
  }),
} satisfies Record<string, SitePage>;

const indexedPages = () =>
  Object.values(SITE_PAGES).filter((entry: SitePage) => entry.indexed);

/** True only on the real site's hosts (not previews or local dev). */
export function isProductionHost(hostname: string) {
  return PRODUCTION_HOSTS.has(hostname.toLowerCase());
}

/**
 * robots.txt. Crawling stays open everywhere: previews are kept out of
 * search by a `noindex` header (entry.server.tsx), which crawlers only see
 * if they are allowed to fetch the page.
 */
export function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** sitemap.xml: every indexed page, at its real address. */
export function sitemapXml() {
  const urls = indexedPages()
    .map((entry) => `  <url><loc>${escapeXml(entry.url)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export type LlmsLink = { description: string; name: string; url: string };

/**
 * llms.txt (the llmstxt.org layout): a plain summary of the site and its
 * pages for AI assistants and answer engines, with the same wording the
 * pages use. `more` lists useful pages off this site (docs, legal).
 */
export function llmsTxt(more: readonly LlmsLink[] = []) {
  const line = ({ description, name, url }: LlmsLink) =>
    `- [${name}](${url}): ${description}`;
  const sections = [
    "# Equiteez",
    `> ${SITE_PAGES.about.description} ${SITE_PAGES.home.description}`,
    "## Pages",
    indexedPages().map(line).join("\n"),
  ];
  if (more.length) sections.push("## More", more.map(line).join("\n"));
  return `${sections.join("\n\n")}\n`;
}
