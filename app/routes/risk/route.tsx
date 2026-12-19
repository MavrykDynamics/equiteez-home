import type { LinksFunction, MetaFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";

import { RRiskPage } from "./components/RRiskPage";
import pageStyles from "./risk.css?url";

const page = pageMeta({
  description:
    "The main risks of investing in tokenized real-world assets on Equiteez: loss of capital, income that is not guaranteed, liquidity, technology and regulation.",
  title: "Risk disclosure | Equiteez",
});

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: pageStyles },
];

/** Not indexed while it is a first draft for legal review, as on the CEO's site. */
export const meta: MetaFunction = () => [
  ...page.meta(),
  { content: "noindex, follow", name: "robots" },
];
export const handle = page.handle;

export default function Risk() {
  return <RRiskPage />;
}
