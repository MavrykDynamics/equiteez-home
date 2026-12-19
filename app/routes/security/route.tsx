import type { MetaFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";

export const meta: MetaFunction = () => [
  { title: "Security: non-custodial by design | Equiteez" },
  {
    name: "description",
    content:
      "Non-custodial wallets, CertiK-audited contracts and ring-fenced assets. Equiteez never holds your funds.",
  },
];

// The page's sections, swipe rows and dock section names are added when the
// page is built.
const phone: RPhoneConfig = {
  cta: ["Join waitlist", "#join"],
  ctaPopup: "early",
};

export default function Security() {
  return <PageLayout phone={phone} waitlistHref="#join" />;
}
