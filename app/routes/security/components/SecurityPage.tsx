import { CustomLink } from "~/a11y/CustomLink";
import { REmailSignup } from "~/lib/molecules/REmailSignup";
import { RMarketingCtaSection } from "~/templates/RMarketingCtaSection/RMarketingCtaSection";

import { BackedSection } from "./BackedSection";
import { CodeSection } from "./CodeSection";
import { CustodySection } from "./CustodySection";
import { DepositsSection } from "./DepositsSection";
import { KeySection } from "./KeySection";
import { OnchainSection } from "./OnchainSection";
import { SecurityHero } from "./SecurityHero";
import { WalletSection } from "./WalletSection";

/**
 * The Security page's sections, ordered by what protects the visitor,
 * strongest first (BUILD.md section 7.4).
 */
export function SecurityPage() {
  return (
    <>
      <SecurityHero />
      <CustodySection />
      <KeySection />
      <CodeSection />
      <BackedSection />
      <OnchainSection />
      <DepositsSection />
      <WalletSection />
      <RMarketingCtaSection
        alt={
          <>
            Own an asset?{" "}
            <CustomLink to="/tokenize">Tokenize it on Equiteez</CustomLink>
          </>
        }
        description="Join the early access list in about 30 seconds and be first in when the first assets open."
        heading={<>Start owning real{"\u00a0"}assets</>}
        id="join"
        image="/images/v3/photo-chalet.webp"
      >
        <REmailSignup inputId="email-sec" style={{ marginTop: 22 }} />
      </RMarketingCtaSection>
    </>
  );
}
