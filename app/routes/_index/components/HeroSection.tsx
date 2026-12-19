import { memo, useEffect, useState } from "react";

import { REmailSignup } from "~/lib/molecules/REmailSignup";
import { prefersReducedMotion } from "~/lib/ui/hooks/useMediaQuery";

import { SKYLINES } from "../home.data";

/** Seconds each skyline holds before the next fades in. */
const SKYLINE_MS = 7000;

/** React 18 does not know `fetchpriority`; it passes the attribute through as written. */
const HIGH_PRIORITY = { fetchpriority: "high" };

/**
 * The headline lines. The current one is "institutions"; the saved
 * "skyline" lines show when the address ends in `#hero-skyline`.
 */
const HERO_LINES = {
  current: {
    heading: <>Own what institutions&nbsp;own.</>,
    sub: "Real estate, private credit, gold and more, with no minimum. Earn monthly. Sell any hour.",
  },
  skyline: {
    heading: <>Own a piece of the&nbsp;skyline.</>,
    sub: "Real estate, private credit, gold and more, split into shares you can buy in any amount. Earn monthly. Sell any hour.",
  },
};

function useHeroLines() {
  const [isSkyline, setIsSkyline] = useState(false);

  useEffect(() => {
    const read = () => setIsSkyline(window.location.hash === "#hero-skyline");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return isSkyline ? HERO_LINES.skyline : HERO_LINES.current;
}

/**
 * Six city skylines cross-fade slowly behind the headline; nothing to click.
 * The first photo loads with the page, the other five once it has loaded.
 * Under reduced motion the first one stays.
 */
const Skyline = memo(function Skyline() {
  const [current, setCurrent] = useState(0);
  const [loadRest, setLoadRest] = useState(false);

  useEffect(() => {
    const start = () => setLoadRest(true);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    if (prefersReducedMotion()) {
      return () => window.removeEventListener("load", start);
    }

    const timer = window.setInterval(
      () => setCurrent((index) => (index + 1) % SKYLINES.length),
      SKYLINE_MS
    );
    return () => {
      window.removeEventListener("load", start);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div aria-hidden="true" className="sky" id="sky">
      {SKYLINES.map((sky, index) => (
        <img
          alt=""
          className={index === current ? "on" : undefined}
          data-city={sky.city}
          data-tz={sky.tz}
          decoding="async"
          height={1067}
          key={sky.city}
          src={index === 0 || loadRest ? sky.src : undefined}
          width={1600}
          {...(index === 0 ? HIGH_PRIORITY : null)}
        />
      ))}
    </div>
  );
});

/** Hero (`#top`): skyline, headline, early access sign-up. */
export const HeroSection = memo(function HeroSection() {
  const lines = useHeroLines();

  return (
    <section aria-label="Introduction" className="hero" id="top">
      <Skyline />
      <div className="w">
        <h1 id="heroH">{lines.heading}</h1>
        <p className="sub" id="heroS">
          {lines.sub}
        </p>
        <REmailSignup inputId="email-top" />
        <p className="note">Launching soon. No minimum, no commitment.</p>
      </div>
    </section>
  );
});
