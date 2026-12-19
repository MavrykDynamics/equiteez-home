import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";

import { HomePage } from "./components/HomePage";
import { FAQ_JSON_LD, SITE_JSON_LD } from "./home.data";
import homeStylesheet from "./home.css?url";

const page = pageMeta({
  title: "Equiteez | Invest in real-world assets, no minimum",
  description:
    "Invest in real estate, private credit, gold and more. No minimum. Earn monthly in USDT and sell any hour on a 24/7 orderbook.",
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
