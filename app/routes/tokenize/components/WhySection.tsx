import clsx from "clsx";
import { memo, useRef } from "react";

import { useInViewOnce } from "./useInViewOnce";

const ROWS = [
  [
    "Upfront platform fee",
    "Six-figure setup and placement fees",
    "None",
    "We earn only when your asset sells and trades",
  ],
  [
    "Time to raise",
    "6 to 12 months of roadshows",
    "8 to 12 weeks",
    "From first call to a live sale",
  ],
  [
    "Who can invest",
    "A handful of local, accredited investors",
    "Global",
    "Retail and professional investors, where permitted",
  ],
  [
    "Minimum ticket",
    "Often $100,000 or more",
    "No minimum",
    "Investors buy any amount, from any wallet",
  ],
  [
    "After the raise",
    "Investors locked in until a sale or refinance",
    "24/7",
    "A live orderbook, every day of the year",
  ],
  [
    "Liquidity for holders",
    "None until exit",
    "Borrow",
    "Holders borrow against their tokens and keep the dividends",
  ],
] as const;

/**
 * "Why Equiteez" (`#why`): two raises on one 12-month clock (`#race`, the
 * bars run once when half in view), then the comparison table (`.cmp`).
 */
export const WhySection = memo(function WhySection() {
  const raceRef = useRef<HTMLDivElement>(null);
  const isRaceIn = useInViewOnce(raceRef, 0.5);

  return (
    <section aria-labelledby="why-h" className="why" id="why">
      <div className="w">
        <div className="shead">
          <h2 id="why-h">
            Capital, liquidity and distribution, with no upfront platform fee
          </h2>
        </div>
        <div
          aria-label="On a twelve month timeline, a raise with Equiteez reaches a live sale in 8 to 12 weeks and then trades around the clock. A typical private placement spends 6 to 12 months on roadshows, and investors are then locked in."
          className={clsx("race", isRaceIn && "in")}
          id="race"
          ref={raceRef}
          role="img"
        >
          <div className="rrow eq">
            <p>
              <b>With Equiteez</b>
              <span>Live sale in 8 to 12 weeks, then trading 24/7</span>
            </p>
            <div className="rt">
              <i className="r1" />
              <i className="r2" />
            </div>
          </div>
          <div className="rrow pp">
            <p>
              <b>A typical private placement</b>
              <span>
                6 to 12 months of roadshows, then locked in until a sale or
                refinance
              </span>
            </p>
            <div className="rt">
              <i className="r3" />
              <i className="r4" />
            </div>
          </div>
          <div aria-hidden="true" className="rax">
            <span>First call</span>
            <span>3 months</span>
            <span>6 months</span>
            <span>9 months</span>
            <span>12 months</span>
          </div>
        </div>
        <div
          aria-label="A typical private placement compared with Equiteez"
          className="cmp"
          role="table"
        >
          <div className="cr ch" role="row">
            <span role="columnheader" />
            <span role="columnheader">A typical private placement</span>
            <span role="columnheader">With Equiteez</span>
          </div>
          {ROWS.map(([label, old, big, detail]) => (
            <div className="cr" key={label} role="row">
              <span role="rowheader">{label}</span>
              <s role="cell">{old}</s>
              <span role="cell">
                <b>{big}</b>
                {detail}
              </span>
            </div>
          ))}
        </div>
        <div className="cmpfoot">
          <p className="fine">
            The old way shows a typical private placement, and it varies by
            market and deal. Equiteez figures are targets. Each asset is
            reviewed for structure, valuation and eligibility before launch.
          </p>
          <a className="pill" href="#book">
            Book a free call
          </a>
        </div>
      </div>
    </section>
  );
});
