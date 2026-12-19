import PageLayout from "~/layouts/PageLayout/Pagelayout";
import { contactMailto } from "~/consts/links";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { FAQSection } from "~/templates/FAQSection";
import { RMarketingCtaSection } from "~/templates/RMarketingCtaSection/RMarketingCtaSection";

import { DealSection } from "./DealSection";
import { PHOTOS } from "./deals";
import { FAQ_GROUPS } from "./faq";
import { HeroSection } from "./HeroSection";
import { HowSection } from "./HowSection";
import { PlatformSection } from "./PlatformSection";
import { ProcessSection } from "./ProcessSection";
import { WaysSection } from "./WaysSection";
import { WhatSection } from "./WhatSection";
import { WhySection } from "./WhySection";

/** The page's phone layer, from the design's m.js. */
const PHONE: RPhoneConfig = {
  cta: ["Book a call", "#book"],
  swipe: ["#spt", ".flow", ".cmp", ".cols", ".caps", ".pl", ".steps3"],
  names: [
    ["#top", "Tokenize"],
    ["#book", "Book a call"],
    ["#how", "How it works"],
    ["#deal", "Your deal"],
    [".flow", "The three steps"],
    ["#why", "Why Equiteez"],
    ["#what", "What we tokenize"],
    ["#platform", "For investors"],
    [".portal", "Company Portal"],
    ["#process", "The process"],
    ["#ways", "Ways to work"],
    ["#faq", "Questions"],
    ["#talk", "Talk to us"],
  ],
};

const TALK_ACTIONS = [
  { href: "#book", label: "Book a free call" },
  {
    href: contactMailto("Tokenizing an asset"),
    label: "Email",
    variant: "out",
  },
] as const;

/** Tokenize (`/tokenize`): for asset owners, ported from the design. */
export function TokenizePage() {
  return (
    <PageLayout
      mainClassName="page-tokenize"
      phone={PHONE}
      waitlistHref="/#early-access"
    >
      <HeroSection />
      <HowSection />
      <DealSection />
      <WhySection />
      <WhatSection />
      <PlatformSection />
      <ProcessSection />
      <WaysSection />
      <FAQSection groups={FAQ_GROUPS} heading="Tokenization FAQ" />
      <RMarketingCtaSection
        actions={TALK_ACTIONS}
        description="A 30 minute call with our team. We review the asset in about a week and come back with a pricing proposal. No cost and no commitment."
        heading={"Tell us about your\u00a0asset"}
        id="talk"
        image={PHOTOS.chalet}
      />
    </PageLayout>
  );
}
