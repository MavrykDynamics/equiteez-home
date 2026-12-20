import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";
import { SITE_PAGES } from "~/lib/utils/sitePages";

import { RRiskPage } from "./components/RRiskPage";
import pageStyles from "./risk.css?url";

const page = pageMeta(SITE_PAGES.risk);

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: pageStyles },
];

export const meta = page.meta;
export const handle = page.handle;

export default function Risk() {
  return <RRiskPage />;
}
