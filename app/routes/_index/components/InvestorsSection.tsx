import { memo } from "react";

const CHAINS = [
  "ETH",
  "TRX",
  "SOL",
  "BNB",
  "ARB",
  "BASE",
  "POL",
  "AVAX",
  "TON",
];

/**
 * Own it in your account (`#investors`): an example order preview and three
 * notes. On phones the notes are a swipe row (see the dock's `swipe`).
 */
export const InvestorsSection = memo(function InvestorsSection() {
  return (
    <section aria-labelledby="inv-h" className="inv" id="investors">
      <div className="w">
        <div className="box">
          <h2 id="inv-h">Own it in your account. No hidden fees.</h2>
          <p className="lede">
            Sign up with email and your account comes with its own secure
            wallet, ready in seconds. No crypto experience needed. Every trade
            shows one all-in price before you confirm.
          </p>
          <div className="receipt">
            <div>
              <div
                aria-label="Example order preview: you spend $1,000, a $10 platform fee comes out of it, the network fee is included, and you get about 9.9 BLDG"
                className="slip num"
                role="img"
              >
                <div className="h">
                  Order preview <span>Example</span>
                </div>
                <div className="r">
                  <span>You spend</span>
                  <span>$1,000.00</span>
                </div>
                <div className="r">
                  <span>Platform fee</span>
                  <span>$10.00</span>
                </div>
                <div className="r hl">
                  <span>Network fee</span>
                  <span>Included</span>
                </div>
                <div className="r">
                  <span>Token price</span>
                  <span>$100.00</span>
                </div>
                <div className="get">
                  <span>You get about</span>
                  <b>9.90 BLDG</b>
                </div>
                <p className="stake">Stake MVRK to cut fees by up to 50%</p>
              </div>
              <p className="fine" style={{ marginTop: 16 }}>
                Example only. Final fees are set per asset.
              </p>
            </div>
            <div className="side">
              {/* Plan 6.2: the "if we went offline" sentence is removed; nothing alarming outside /risk. */}
              <div className="note">
                <h3>Always in your wallet</h3>
                <p>
                  Equiteez never holds your tokens or your USDT. Trades settle
                  wallet to wallet, and dividends are paid straight to you.
                  Export your keys any time.
                </p>
              </div>
              <div className="note">
                <h3>No gas token needed</h3>
                <p>
                  You never need to hold MVRK or any other token for network
                  costs. The network fee is already built into the all-in price
                  you see before you confirm, so there is nothing extra to buy
                  or top up before a trade.
                </p>
              </div>
              <div className="note">
                <h3>Deposit from any chain</h3>
                <p>
                  Send USDT or other assets, such as USDC or SOL, from the chain
                  you already use. One click, and it lands as USDT in your
                  Equiteez wallet.
                </p>
                <div aria-label="Supported chains" className="chains">
                  {CHAINS.map((chain) => (
                    <span key={chain}>{chain}</span>
                  ))}
                  <em>and more</em>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
