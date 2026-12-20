import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";
import { SITE_PAGES } from "~/lib/utils/sitePages";

import pageStyles from "./about.css?url";
import { RAboutPage } from "./components/RAboutPage";

const page = pageMeta(SITE_PAGES.about);

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: pageStyles },
];
export const meta = page.meta;
export const handle = page.handle;

export default function About() {
  return <RAboutPage />;
}
