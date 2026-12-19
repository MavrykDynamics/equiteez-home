import { memo } from "react";

import { CustomLink } from "~/a11y/CustomLink";

const CHAPTERS = [
  ["#custody", "01", "Your assets stay under your control"],
  ["#key", "02", "Your key is never in one place"],
  ["#code", "03", "The code is proven and audited"],
  ["#backed", "04", "Every asset is ring-fenced"],
  ["#onchain", "05", "Everything is verifiable onchain"],
] as const;

/** Hero (`#top`): headline, "Where everything is held" and the chapter index. */
export const SecurityHero = memo(function SecurityHero() {
  return (
    <section aria-labelledby="s-h" className="phero shero" id="top">
      <div className="w">
        <div className="sh-top">
          <div>
            <span className="tag dark">Security</span>
            <h1 id="s-h">Your assets stay{"\u00a0"}yours.</h1>
            <p className="sub">
              Equiteez never holds your funds. Every token is issued by a legal
              entity that holds a real asset, and the code that moves it is
              proven and independently audited.
            </p>
            <div className="acts">
              <CustomLink className="pill light" data-popup="early" to="#join">
                Get early access
              </CustomLink>
              <CustomLink className="pill out" to="#custody">
                See how you are protected
              </CustomLink>
            </div>
          </div>
          <div
            aria-label="Your tokens and USDT are held in your own wallet, or locked in an order you placed. The asset is held in its own legal entity. Equiteez holds neither."
            className="held"
            role="img"
          >
            <p className="hh">Where everything is held</p>
            <div className="hr">
              <i className="gl full" />
              <div>
                <b>Your tokens and USDT</b>
                <span>In your wallet, or locked in your own order</span>
              </div>
            </div>
            <div className="hr">
              <i className="gl full" />
              <div>
                <b>The asset</b>
                <span>In its own legal entity</span>
              </div>
            </div>
            <div className="hr none">
              <i className="gl" />
              <div>
                <b>Equiteez</b>
                <span>Holds neither</span>
              </div>
            </div>
          </div>
        </div>
        <ol aria-label="What protects you" className="sidx hcols">
          {CHAPTERS.map(([href, number, label]) => (
            <li key={href}>
              <CustomLink to={href}>
                <i>{number}</i>
                {label}
              </CustomLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
});
