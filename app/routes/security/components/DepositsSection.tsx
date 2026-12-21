import { memo, useRef } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";

import { initDeposits } from "../scripts/deposits";

const SOURCES = [
  ["USDT", "Arbitrum", "20%"],
  ["USDC", "Ethereum", "42%"],
  ["SOL", "Solana", "64%"],
] as const;

/** Deposits (`#deposits`): any chain in, through a verifier, to your wallet. */
export const DepositsSection = memo(function DepositsSection() {
  const ref = useRef<HTMLElement>(null);
  useImperativeSection(ref, initDeposits);

  return (
    <section
      aria-labelledby="c6-h"
      className="sec ch dep"
      id="deposits"
      ref={ref}
    >
      <div className="w depgrid">
        <div>
          {/* each sentence stays together: the break falls at the full stop */}
          <h2 id="c6-h">
            <span className="inline-block">Fund from any chain.</span>{" "}
            <span className="inline-block">
              It lands as USDT, or it returns.
            </span>
          </h2>
          <p className="lede">
            Send USDT, USDC, SOL and more from any major chain. It lands as
            USDT, ready to invest.
          </p>
          <p className="lede l2">
            Deposits route through NEAR Intents, where a verifier contract
            settles each one onchain. A deposit either arrives in your wallet in
            full or goes back automatically to the address it came from.
          </p>
        </div>
        <div
          aria-label="A deposit from another chain passes a verifier contract and arrives in your wallet as USDT. Anything that cannot complete returns to the sending address."
          className="dg ddep"
          role="img"
        >
          <canvas id="cvDep" />
          {SOURCES.map(([coin, chain, top]) => (
            <span className="lb dch" key={coin} style={{ left: "15%", top }}>
              <b>{coin}</b>
              <small>{chain}</small>
            </span>
          ))}
          <span className="lb dvr" style={{ left: "52%", top: "42%" }}>
            <b>Verifier contract</b>
            <small>Settles onchain</small>
          </span>
          <span className="lb dwl" style={{ left: "86%", top: "42%" }}>
            <b>Your wallet</b>
            <small>Arrives as&nbsp;USDT</small>
          </span>
          <span className="lb" style={{ left: "52%", top: "90%" }}>
            <small>
              Anything that cannot complete returns to the sending address
            </small>
          </span>
        </div>
      </div>
    </section>
  );
});
