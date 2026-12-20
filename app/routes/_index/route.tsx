import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";
import { SITE_PAGES } from "~/lib/utils/sitePages";

import { HomePage } from "./components/HomePage";
import { FAQ_JSON_LD, SITE_JSON_LD } from "./home.data";
import homeStylesheet from "./home.css?url";

const page = pageMeta({
  ...SITE_PAGES.home,
  jsonLd: [...SITE_JSON_LD, FAQ_JSON_LD],
});

export const meta = page.meta;
export const handle = page.handle;

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: homeStylesheet },
];

export default function Index() {
  return <HomePage />;
}
