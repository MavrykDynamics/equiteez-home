import { CustomLink } from "~/a11y/CustomLink";
import { REmailSignup } from "~/lib/molecules/REmailSignup";
import { FAQSection } from "~/templates/FAQSection";
import { RMarketingCtaSection } from "~/templates/RMarketingCtaSection";

import { AffiliatesHero } from "./AffiliatesHero";
import { AFFILIATE_FAQ } from "./affiliatesFaq";
import { CalculatorSection } from "./CalculatorSection";
import { PerUserSection } from "./PerUserSection";
import { RulesSection } from "./RulesSection";

/** The Affiliates page's sections, in the design's order. */
export function RAffiliatesPage() {
  return (
    <>
      <AffiliatesHero />
      <PerUserSection />
      <CalculatorSection />
      <RulesSection />
      <FAQSection groups={AFFILIATE_FAQ} heading="Affiliate FAQ" />
      <RMarketingCtaSection
        alt={
          <>
            Run a brokerage or want your own platform?{" "}
            <CustomLink to="/tokenize">Tokenize with Equiteez</CustomLink>
          </>
        }
        description="Join the early access list in about 30 seconds. Your link and code come with your account."
        heading={<>Start earning from your{"\u00a0"}network</>}
        id="join"
        image="/images/v3/photo-office.webp"
      >
        <REmailSignup
          inputId="email-aff"
          style={{ marginTop: 22 }}
          submitLabel="Get your link"
        />
      </RMarketingCtaSection>
    </>
  );
}
