import PageLayout from "~/layouts/PageLayout/Pagelayout";

import { AboutBackers } from "../AboutBackers";
import { AboutBuiltBy } from "../AboutBuiltBy";
import { AboutClosing } from "../AboutClosing";
import { AboutHero } from "../AboutHero";
import { AboutPillars } from "../AboutPillars";
import { AboutTeam } from "../AboutTeam";

/**
 * About: the CEO's About content in the new design (plan 5.5), team
 * included. Styles in app/routes/about/about.css, scoped to
 * `.page-about`.
 */
export function RAboutPage() {
  return (
    <PageLayout mainClassName="page-about">
      <AboutHero />
      <AboutBuiltBy />
      <AboutTeam />
      <AboutBackers />
      <AboutPillars />
      <AboutClosing />
    </PageLayout>
  );
}
