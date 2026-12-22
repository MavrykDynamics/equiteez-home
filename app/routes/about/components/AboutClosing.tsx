import { EQUITEEZ_CONTACT_PATH, EQUITEEZ_DOCS_URL } from "~/consts/links";
import {
  RMarketingCtaSection,
  type RMarketingCtaAction,
} from "~/templates/RMarketingCtaSection";

/** The CEO's four closing links; "Contact us" opens the contact popup. */
const ACTIONS: readonly RMarketingCtaAction[] = [
  { href: "/security", label: "How we keep assets safe" },
  { href: "/tokenize", label: "Tokenize your asset", variant: "out" },
  { href: EQUITEEZ_DOCS_URL, label: "Read the docs", variant: "out" },
  {
    href: EQUITEEZ_CONTACT_PATH,
    label: "Contact us",
    popup: "contact",
    variant: "out",
  },
];

/** The shared closing section, carrying the CEO's closing links as pills. */
export function AboutClosing() {
  return (
    <RMarketingCtaSection
      actions={ACTIONS}
      description="See how assets are kept safe, bring an asset of your own, or talk to our team."
      heading={"More about\u00a0Equiteez"}
      id="more"
    />
  );
}
