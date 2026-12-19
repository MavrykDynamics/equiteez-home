import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";

import { AboutBackers } from "../AboutBackers";
import { AboutBuiltBy } from "../AboutBuiltBy";
import { AboutClosing } from "../AboutClosing";
import { AboutHero } from "../AboutHero";
import { AboutPillars } from "../AboutPillars";

/** Phone dock: names the section being read. */
const PHONE: RPhoneConfig = {
  names: [
    ["#top", "About"],
    ["#who", "Who runs Equiteez"],
    ["#backers", "Backers"],
    ["#pillars", "Own, earn, trade"],
    ["#more", "More about Equiteez"],
  ],
};

/**
 * About: the CEO's About content in the new design (plan 5.5). No team
 * section in this release. Styles in app/routes/about/about.css, scoped to
 * `.page-about`.
 */
export function RAboutPage() {
  return (
    <PageLayout phone={PHONE}>
      <div className="page-about">
        <AboutHero />
        <AboutBuiltBy />
        <AboutBackers />
        <AboutPillars />
        <AboutClosing />
      </div>
    </PageLayout>
  );
}
