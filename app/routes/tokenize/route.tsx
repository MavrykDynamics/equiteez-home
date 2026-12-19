import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";
import { EQUITEEZ_SITE_URL } from "~/consts/links";

import { FAQ_JSON_LD } from "./components/faq";
import { TokenizePage } from "./components/TokenizePage";
import stylesheet from "./tokenize.css?url";

const SERVICE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Real-world asset tokenization",
  serviceType: "Asset tokenization",
  url: `${EQUITEEZ_SITE_URL}/tokenize`,
  description:
    "Raise capital from investors worldwide and keep control of your asset. Your investors get monthly payouts and a market to trade on 24/7. No upfront platform fee: we earn when your asset sells and trades.",
  provider: {
    "@type": "Organization",
    "@id": `${EQUITEEZ_SITE_URL}/#organization`,
    name: "Equiteez",
  },
  areaServed: "Worldwide",
  audience: { "@type": "BusinessAudience", name: "Asset owners" },
  offers: {
    "@type": "Offer",
    description:
      "No Upfront Platform Fee. Equiteez earns when the asset sells and trades. Target time to launch: 8 to 12 weeks.",
  },
};

const page = pageMeta({
  title: "Tokenize real estate and other assets | Equiteez",
  description:
    "Tokenize real estate, private credit, gold and more. Raise capital from investors worldwide and keep control. No upfront platform fee.",
  jsonLd: [SERVICE_JSON_LD, FAQ_JSON_LD],
});

export const meta = page.meta;
export const handle = page.handle;

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

export default function Tokenize() {
  return <TokenizePage />;
}
