import { useEffect } from "react";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { RBackers } from "~/templates/RBackers";
import { FAQSection } from "~/templates/FAQSection";

import { FAQ } from "../home.data";
import { AssetsSection } from "./AssetsSection";
import { CalcSection } from "./CalcSection";
import { ClosingSection } from "./ClosingSection";
import { HeroSection } from "./HeroSection";
import { HowSection } from "./HowSection";
import { InvestorsSection } from "./InvestorsSection";
import { LargerInvestorsSection } from "./LargerInvestorsSection";
import { MoreSection } from "./MoreSection";
import { OwnSection } from "./OwnSection";
import { SellSection } from "./SellSection";

/**
 * The home page's phone layer: the dock names its sections, three grids
 * become swipe rows, and (as in the design) the dock shows after a third of
 * the hero and hides over the sign-up and the footer.
 */
const phone: RPhoneConfig = {
  hideNear: ["#early-access", "footer"],
  names: [
    ["#top", "Equiteez"],
    ["#assets", "Real assets"],
    ["#how", "How it works"],
    ["#own", "What you own"],
    ["#home-calc", "Calculator"],
    ["#sell", "Selling"],
    ["#investors", "Your account"],
    ["#home-investors", "Larger investors"],
    ["#home-more", "More ways to earn"],
    ["#faq", "Questions"],
    ["#early-access", "Join the list"],
  ],
  showWhen: ({ hero, scrollY }) => !!hero && scrollY > hero.offsetHeight * 0.35,
  swipe: ["#investors .receipt", "#home-investors .perks", "#home-more .grid"],
};

/**
 * Links like `/#home-calc` from other pages: the browser (or Remix) scrolls
 * to the target straight away, but the pinned sections and photos can still
 * change the page height while the page settles. Land on the target again
 * once the page has loaded, unless the visitor has scrolled meanwhile.
 */
function useHashLanding() {
  useEffect(() => {
    let id = "";
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // a malformed link anchor: stay at the top
    }
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    let frame = 0;
    let moved = false;
    const onUserScroll = () => {
      moved = true;
    };
    const land = () => {
      if (moved) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "instant", block: "start" });
      });
    };

    const timer = window.setTimeout(land, 60);
    const late = window.setTimeout(land, 700);
    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((name) =>
      window.addEventListener(name, onUserScroll, { once: true, passive: true })
    );
    if (document.readyState !== "complete") {
      window.addEventListener("load", land, { once: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(late);
      cancelAnimationFrame(frame);
      window.removeEventListener("load", land);
      events.forEach((name) => window.removeEventListener(name, onUserScroll));
    };
  }, []);
}

/** The home page (`/`), ported from the design's homepage. */
export function HomePage() {
  useHashLanding();

  return (
    <PageLayout
      mainClassName="page-home"
      phone={phone}
      waitlistHref="#early-access"
    >
      <HeroSection />
      <RBackers />
      <AssetsSection />
      <HowSection />
      <OwnSection />
      <CalcSection />
      <SellSection />
      <InvestorsSection />
      <LargerInvestorsSection />
      <MoreSection />
      <FAQSection groups={FAQ} heading="Questions, answered" />
      <ClosingSection />
    </PageLayout>
  );
}
