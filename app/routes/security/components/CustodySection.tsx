import { memo, useMemo, useRef, useState } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";
import { RTabSwitcher } from "~/lib/organisms/RTabSwitcher/RTabSwitcher";

import {
  initCustody,
  type CustodyState,
  type TradeMode,
} from "../scripts/custody";

const ENDINGS = [
  { id: "fill", label: "A buyer fills it" },
  { id: "cancel", label: "You cancel it" },
] as const;

/** The diagram's status line; the script writes it every step. */
const TradeStat = memo(function TradeStat() {
  return (
    <p className="dstat" data-imperative id="tradeStat">
      <i />
      <span>You place a sell order</span>
    </p>
  );
});

/** 01 Custody (`#custody`): the order-lock diagram and three facts. */
export const CustodySection = memo(function CustodySection() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<TradeMode>("fill");
  const state = useMemo<CustodyState>(
    () => ({ mode, onAutoMode: setMode }),
    [mode]
  );
  useImperativeSection(ref, initCustody, state);

  return (
    <section aria-labelledby="c1-h" className="sec ch" id="custody" ref={ref}>
      <div className="w">
        <div className="shead split">
          <h2 id="c1-h">
            In your wallet, or locked by code. Never held by Equiteez.
          </h2>
          <p className="lede">
            Your tokens and <RTerm term="USDT" /> sit in a wallet only you
            control. When you place an order, that amount locks in the audited{" "}
            <RTerm term="Orderbook">orderbook</RTerm> contract. Only a completed
            trade or your own cancel can move it.
          </p>
        </div>
        <div className="dgp">
          <div
            aria-label="You place a sell order and your tokens lock in the orderbook contract. If a buyer fills the order, the tokens go to the buyer and the USDT comes to you in the same transaction. If you cancel, the tokens return to your wallet. Equiteez holds nothing at any point."
            className="dg dtrade"
            role="img"
          >
            <canvas id="cvTrade" />
            <span className="lb" style={{ left: "15%", top: "22%" }}>
              <b>Your wallet</b>
            </span>
            <span className="lb" style={{ left: "85%", top: "22%" }}>
              <b>Buyer&apos;s wallet</b>
            </span>
            <span className="lb gh" style={{ left: "50%", top: "11.5%" }}>
              <b>Equiteez</b>
              <small>Holds nothing</small>
            </span>
            <span className="lb" style={{ left: "50%", top: "91%" }}>
              <b>Orderbook contract</b>
            </span>
          </div>
          <div className="dbar seg dark">
            <TradeStat />
            <p className="dleg">
              <em className="t">Asset token</em>
              <em className="g">USDT</em>
            </p>
            <RTabSwitcher
              activeTabId={mode}
              ariaLabel="How the order ends"
              id="tradeSeg"
              onChange={(id) => setMode(id as TradeMode)}
              tabs={ENDINGS}
            />
          </div>
        </div>
        <ul className="facts3">
          <li>
            <b>Equiteez never holds your funds</b>
            <p>
              Equiteez is{" "}
              <span className="whitespace-nowrap">
                <RTerm term="Non-custodial">non-custodial</RTerm>.
              </span>{" "}
              Your tokens and USDT are either in your own wallet or locked in an
              order you placed.
            </p>
          </li>
          <li>
            <b>Orders lock in the contract</b>
            <p>
              A limit order locks its tokens or USDT in the orderbook contract.
              They stay there until the order fills or you cancel it.
            </p>
          </li>
          <li>
            <b>Only two ways out</b>
            <p>
              A completed trade sends each side what it bought. A cancel sends
              your funds straight back to you. The contract was audited by
              CertiK before&nbsp;launch.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
});
