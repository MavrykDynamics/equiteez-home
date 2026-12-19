import type { LinksFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { pageMeta } from "~/lib/utils/pageMeta";

import { SecurityPage } from "./components/SecurityPage";
import stylesheet from "./security.css?url";

const page = pageMeta({
  description:
    "Non-custodial wallets, CertiK-audited contracts and ring-fenced assets. Equiteez never holds your funds.",
  title: "Security: non-custodial by design | Equiteez",
});

export const meta = page.meta;
export const handle = page.handle;

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

/** Phone layer: dock button, swipe rows and dock section names, as in the design. */
const phone: RPhoneConfig = {
  cta: ["Get early access", "#join"],
  ctaPopup: "early",
  names: [
    ["#top", "Security"],
    ["#custody", "Custody"],
    ["#key", "Your key"],
    [".kfacts", "Your wallet's key"],
    ["#code", "Code"],
    ["#audits", "The proof"],
    ["#backed", "Legal structure"],
    [".rolesp", "Who does what"],
    ["#onchain", "Transparency"],
    ["#deposits", "Deposits"],
    ["#easy", "Your wallet"],
    ["#join", "Join the list"],
  ],
  swipe: [".facts3", ".ksteps", ".prules", ".cells", ".nodes4", ".feat3"],
};

export default function Security() {
  return (
    <PageLayout
      mainClassName="page-security"
      phone={phone}
      waitlistHref="#join"
    >
      <SecurityPage />
    </PageLayout>
  );
}
