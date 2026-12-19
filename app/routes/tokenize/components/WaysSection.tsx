import { memo } from "react";

/** "Start small, grow into your own platform" (`#ways`): three steps. */
export const WaysSection = memo(function WaysSection() {
  return (
    <section aria-labelledby="ways-h" className="ways" id="ways">
      <div className="w">
        <div className="shead">
          <h2 id="ways-h">Start small, grow into your own platform</h2>
        </div>
        <ol className="steps3">
          <li>
            <span className="k">01</span>
            <h3>List on Equiteez</h3>
            <p>
              Your asset on our marketplace, in front of our investors and
              affiliates.
            </p>
            <span className="tag">Where most owners start</span>
          </li>
          <li>
            <span className="k">02</span>
            <h3>Branded store</h3>
            <p>
              Your own storefront inside Equiteez, carrying your brand and your
              assets.
            </p>
          </li>
          <li>
            <span className="k">03</span>
            <h3>White-label platform</h3>
            <p>
              Run your own tokenization platform on the same audited contracts.
            </p>
          </li>
        </ol>
        <div className="waysfoot">
          <p>
            Our consulting team works with you at every stage, from the first
            assessment to launch.
          </p>
          <a className="pill" href="#book">
            Book a free call
          </a>
        </div>
      </div>
    </section>
  );
});
