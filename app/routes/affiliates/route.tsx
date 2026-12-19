import type { MetaFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";

export const meta: MetaFunction = () => [
  { title: "Affiliate program: earn from every trade | Equiteez" },
  {
    name: "description",
    content:
      "Share one link and earn from every trade the users you bring make on the Equiteez secondary market. Paid in USDT and RWA tokens.",
  },
];

// The page's sections, swipe rows and dock section names are added when the
// page is built.
const phone: RPhoneConfig = {
  cta: ["Get your link", "#join"],
  ctaPopup: "affiliate",
};

export default function Affiliates() {
  return <PageLayout phone={phone} waitlistHref="#join" />;
}
