import type { LinksFunction } from "@remix-run/cloudflare";

import { pageMeta } from "~/lib/utils/pageMeta";

import pageStyles from "./about.css?url";
import { RAboutPage } from "./components/RAboutPage";

const page = pageMeta({
  description:
    "Equiteez is a tokenization platform for yield-bearing real-world assets, built and operated by Mavryk Dynamics on Mavryk Network.",
  title: "About: real assets, open to everyone | Equiteez",
});

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: pageStyles },
];
export const meta = page.meta;
export const handle = page.handle;

export default function About() {
  return <RAboutPage />;
}
