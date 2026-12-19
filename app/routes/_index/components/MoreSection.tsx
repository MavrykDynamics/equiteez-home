import { memo } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_APP_URL } from "~/consts/links";
import { Arrow } from "~/lib/atoms/RIcons";

/**
 * More ways to earn (`#home-more`): staking (opens the staking tiers popup,
 * the app stays the no-JS fallback) and the affiliate program.
 */
export const MoreSection = memo(function MoreSection() {
  return (
    <section aria-labelledby="more-h" className="more" id="home-more">
      <div className="w">
        <h2 id="more-h">More ways to earn</h2>
        <div className="grid">
          <a className="earn" data-popup="stake" href={EQUITEEZ_APP_URL}>
            <span className="fig">
              9%<small>APY</small>
            </span>
            <h3>Stake MVRK</h3>
            <p>
              Your staked MVRK keeps earning rewards while it cuts your trading
              fees by up to 50%. Stakers also get into new launches early.
            </p>
            <span className="go">
              See staking tiers <Arrow />
            </span>
          </a>
          <CustomLink className="earn" to="/affiliates">
            <span className="fig" style={{ color: "var(--ink)" }}>
              Invite<small>&amp; earn</small>
            </span>
            <h3>Share your link</h3>
            <p>
              When people you invite trade, you earn points, redeemable monthly
              for USDT and RWA tokens.
            </p>
            <span className="go">
              How the program works <Arrow />
            </span>
          </CustomLink>
        </div>
      </div>
    </section>
  );
});
