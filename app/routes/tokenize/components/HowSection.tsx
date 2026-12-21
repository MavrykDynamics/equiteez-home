import { memo, useRef } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";

import { initSplit } from "../scripts/split";

/**
 * "One building, one owner" (`#how`): a pinned, scroll-driven canvas; on
 * phones the three texts are a swipe row that drives it (scripts/split.ts).
 * No props or state, so React never re-renders what the script changes.
 */
export const HowSection = memo(function HowSection() {
  const ref = useRef<HTMLElement>(null);
  useImperativeSection(ref, initSplit);

  return (
    <section
      aria-label="How one asset becomes tokens"
      className="tsplit dk"
      id="how"
      ref={ref}
    >
      <div className="sp" id="sp">
        <div className="pin">
          <div className="w spg">
            <div className="spt" id="spt">
              <div className="stx on">
                <p className="fig num">$25M</p>
                <h2>One building, one owner.</h2>
                <p>
                  Today the whole asset sits with you. Selling part of it the
                  old way means one large buyer, 6 to 12 months of roadshows and
                  six-figure setup and placement fees.
                </p>
              </div>
              <div className="stx">
                <p className="fig num">$100</p>
                <h2>Split into tokens.</h2>
                <p>
                  The asset&apos;s own legal entity issues tokens, each a share
                  of its net income and any sale proceeds. Here, 250,000 tokens
                  at $100 each.
                </p>
              </div>
              <div className="stx">
                <p className="fig num">40%</p>
                <h2>Offer part. Keep control.</h2>
                <p>
                  Investors worldwide buy the share you offer, any amount from
                  any wallet. The capital comes back to you, and they receive
                  40% of the rent, paid monthly in{" "}
                  <span className="whitespace-nowrap">
                    <RTerm term="USDT" />.
                  </span>
                </p>
              </div>
            </div>
            <div className="spv">
              <canvas aria-hidden="true" id="spc" />
              <div className="spl" id="spl">
                <span className="a">You keep 60%</span>
                <span className="b">Offered to investors 40%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
