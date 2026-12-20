import type { LinksFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { pageMeta } from "~/lib/utils/pageMeta";
import { SITE_PAGES } from "~/lib/utils/sitePages";

import stylesheet from "./affiliates.css?url";
import { AFFILIATE_FAQ_JSON_LD } from "./components/affiliatesFaq";
import { RAffiliatesPage } from "./components/RAffiliatesPage";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

const page = pageMeta({
  ...SITE_PAGES.affiliates,
  jsonLd: AFFILIATE_FAQ_JSON_LD,
});

export const meta = page.meta;
export const handle = page.handle;

/** The design's phone layer (handoff/source/affiliates/m.js). */
const phone: RPhoneConfig = {
  cta: ["Get your link", "#join"],
  ctaPopup: "affiliate",
  names: [
    ["#top", "Affiliates"],
    [".dash", "How it works"],
    ["#per", "Per user"],
    ["#calc", "What you could earn"],
    [".unit", "From trade to payout"],
    ["#rules", "How you earn"],
    [".rgrid>div+div", "How you get paid"],
    ["#faq", "Questions"],
    ["#join", "Get your link"],
  ],
  swipe: [".how3", ".tiers"],
};

export default function Affiliates() {
  return (
    <PageLayout
      mainClassName="page-affiliates"
      phone={phone}
      waitlistHref="#join"
    >
      <RAffiliatesPage />
    </PageLayout>
  );
}
