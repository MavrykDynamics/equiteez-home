import { memo } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { REmailSignup } from "~/lib/molecules/REmailSignup";
import { RMarketingCtaSection } from "~/templates/RMarketingCtaSection";

import { IMG } from "../home.data";

/** Start owning real assets (`#early-access`): the closing sign-up. */
export const ClosingSection = memo(function ClosingSection() {
  return (
    <RMarketingCtaSection
      alt={
        <>
          Own an asset?{" "}
          <CustomLink to="/tokenize">
            Tokenize it on Equiteez
            <svg aria-hidden="true" fill="none" viewBox="0 0 16 16">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          </CustomLink>
        </>
      }
      className="cta"
      description="Join the early access list in about 30 seconds and be first in when the first assets open."
      heading={<>Start owning real&nbsp;assets</>}
      id="early-access"
      image={`${IMG}/sky-dubai.webp`}
    >
      <REmailSignup inputId="email-end" />
    </RMarketingCtaSection>
  );
});
