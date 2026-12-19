import type { MetaFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";

export const meta: MetaFunction = () => [
  { title: "Tokenize real estate and other assets | Equiteez" },
  {
    name: "description",
    content:
      "Tokenize real estate, private credit, gold and more. Raise capital from investors worldwide and keep control. No upfront platform fee.",
  },
];

// The page's sections, swipe rows and dock section names are added when the
// page is built.
const phone: RPhoneConfig = { cta: ["Book a call", "#book"] };

export default function Tokenize() {
  return <PageLayout phone={phone} waitlistHref="/#early-access" />;
}
