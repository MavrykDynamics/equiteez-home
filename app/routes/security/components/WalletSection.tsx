import { memo } from "react";

import { CustomLink } from "~/a11y/CustomLink";

/**
 * Your wallet (`#easy`): no gas, bring your own wallet, non-custodial. Its
 * "Get early access" button opens the sign-up popup, as on the CEO's site
 * (plan section 5.7).
 */
export const WalletSection = memo(function WalletSection() {
  return (
    <section aria-labelledby="c7-h" className="sec ch easy" id="easy">
      <div className="w">
        <div className="shead split">
          {/* each sentence stays together: the break falls at the full stop */}
          <h2 id="c7-h">
            <span className="inline-block">Your wallet.</span>{" "}
            <span className="inline-block">As easy as an account.</span>
          </h2>
          <div>
            <p className="lede">
              Sign in with your email and you are done. You get your own
              embedded wallet, so your tokens and USDT are yours and are never
              held by Equiteez.
            </p>
            <div className="acts">
              <CustomLink className="pill" data-popup="early" to="#join">
                Get early access
              </CustomLink>
            </div>
          </div>
        </div>
        <div className="feat3">
          <div>
            <b>No gas to pay</b>
            <p>
              The network fee is built into every trade, so you never need to
              hold crypto for gas.
            </p>
          </div>
          <div>
            <b>Bring your own wallet</b>
            <p>
              Already onchain? Connect a Mavryk Wallet and trade from it
              instead.
            </p>
          </div>
          <div>
            <b>Non-custodial</b>
            <p>
              Equiteez never holds your funds. Wallet security runs on MPC by
              Dynamic, a Fireblocks company.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
