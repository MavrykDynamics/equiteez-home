import clsx from "clsx";
import { useState } from "react";

import { RSteadyText } from "~/lib/atoms/RSteadyText";
import { RSlider } from "~/lib/organisms/RSlider";

import {
  TIERS,
  TRADE_RANGE,
  USERS_RANGE,
  calculate,
  tierDetails,
  tradeFromSlider,
} from "../scripts/calculator";
import { formatDollars } from "../scripts/format";

/* The note under the tier bar runs from one line to three as the sliders and
   the tapped tier change. Its longest versions (sampled across the sliders
   and every tier) are laid out unseen in its place, so the strip and tiers
   below never move. */
const NOTE_VERSIONS = (() => {
  const notes = new Set<string>();
  for (const users of [1, 2, 9, 10, 20, 50, 99, 100])
    for (const position of [0, 10, 25, 50, 75, 90, 100])
      for (const picked of [null, 0, 1, 2, 3, 4])
        notes.add(calculate(users, tradeFromSlider(position), picked).note);
  return [...notes].sort((a, b) => b.length - a.length).slice(0, 4);
})();

const tradeValueText = (position: number) =>
  formatDollars(tradeFromSlider(position));

/**
 * Calculator (`#calc`): two sliders, the sentence and results, progress to
 * the next tier, the one-trade strip (`.unit`) and the five tiers. Tapping a
 * tier shows what it takes to reach it; tapping it again clears it. The maths
 * is the design's, in scripts/calculator.ts.
 */
export function CalculatorSection() {
  const [users, setUsers] = useState<number>(USERS_RANGE.default);
  const [tradePosition, setTradePosition] = useState<number>(
    TRADE_RANGE.default
  );
  const [picked, setPicked] = useState<number | null>(null);
  const trade = tradeFromSlider(tradePosition);
  const result = calculate(users, trade, picked);

  return (
    <section aria-labelledby="calc-h" className="sec calc" id="calc">
      <div className="w">
        <div className="shead">
          <h2 id="calc-h">See what your network is worth</h2>
          <p className="lede">
            Every $1 of fees the users you invite pay on the secondary market
            earns you one base point. Your tier multiplies them, and each point
            pays 20 cents.
          </p>
        </div>
        <div className="cbox">
          <div className="cin">
            <p className="sent">
              If you bring{" "}
              <b className="num" id="vU">
                {result.usersLabel}
              </b>{" "}
              and each one trades{" "}
              <b className="num" id="vT">
                {result.trade}
              </b>{" "}
              a year,
            </p>
            <div className="ctl">
              <div className="cl">
                <span>Users you bring</span>
                <b className="num" id="vU2">
                  {users}
                </b>
              </div>
              <RSlider
                aria-label="Users you bring"
                id="sU"
                max={USERS_RANGE.max}
                min={USERS_RANGE.min}
                onValueChange={setUsers}
                value={users}
              />
              <div className="sl num">
                <span>1</span>
                <span>100</span>
              </div>
            </div>
            <div className="ctl">
              <div className="cl">
                <span>Each one trades a year</span>
                <b className="num" id="vT2">
                  {result.trade}
                </b>
              </div>
              <RSlider
                aria-label="Each user trades a year"
                getAriaValueText={tradeValueText}
                id="sT"
                max={TRADE_RANGE.max}
                min={TRADE_RANGE.min}
                onValueChange={setTradePosition}
                value={tradePosition}
              />
              <div className="sl num">
                <span>$1,000</span>
                <span>$100,000</span>
              </div>
            </div>
          </div>
          <div className="cout">
            <p className="k">You could earn about</p>
            <p className="tot num">
              <b id="rY">{result.year}</b> a year
            </p>
            <dl className="trio hcols">
              <div>
                <dt>A month</dt>
                <dd className="num" id="rM">
                  {result.month}
                </dd>
              </div>
              <div>
                <dt>Per user per year</dt>
                <dd className="num" id="rU">
                  {result.perUser}
                </dd>
              </div>
              <div>
                <dt>Base points</dt>
                <dd className="num" id="rP">
                  {result.basePoints}
                </dd>
              </div>
            </dl>
            <div className="prog">
              <div className="pl">
                <b id="tNow">{result.nowLabel}</b>
                <span id="tNext">{result.nextLabel}</span>
              </div>
              <div className="bar">
                <i id="tBar" style={{ width: `${result.barPercent}%` }} />
              </div>
              <p id="tNote">
                <RSteadyText versions={NOTE_VERSIONS}>
                  {result.note}
                </RSteadyText>
              </p>
            </div>
          </div>
        </div>
        <div
          aria-label="How one trade becomes your payout. A user you invited pays 20 dollars in trading fees. You earn 20 base points. Your tier multiplies them. Each point pays 20 cents."
          className="unit"
          id="unit"
          role="img"
        >
          <p className="uh">How one trade becomes your payout</p>
          <ol className="hcols">
            <li>
              <small>A user you invited pays</small>
              <b className="num">$20</b>
              <span>in trading fees on the secondary market</span>
            </li>
            <li>
              <small>You earn</small>
              <b className="num">20</b>
              <span>base points, one for every $1 of fees</span>
            </li>
            <li>
              <small>Your tier multiplies them</small>
              <b className="num" id="uX">
                {result.unit.multiplier}
              </b>
              <span>
                <em id="uT">{result.unit.tier}</em>, so{" "}
                <em id="uN">{result.unit.points}</em> points
              </span>
            </li>
            <li className="pay">
              <small>You are paid</small>
              <b className="num" id="uP">
                {result.unit.payout}
              </b>
              <span>20 cents a point, in USDT and RWA tokens</span>
            </li>
          </ol>
        </div>
        <div
          aria-label="Affiliate tiers"
          className="tiers"
          id="tiers"
          role="group"
        >
          {TIERS.map((tier, index) => {
            const [unlocks, pays, cap] = tierDetails(tier);
            return (
              <button
                aria-pressed={index === picked}
                className={clsx(
                  "tier",
                  index === result.current && "on",
                  index === picked && index !== result.current && "sel"
                )}
                data-i={index}
                key={tier.name}
                onClick={() =>
                  setPicked((current) => (current === index ? null : index))
                }
                style={{ minHeight: 150 + index * 22 }}
                type="button"
              >
                <span className="you">You</span>
                <span className="x">{tier.multiplier}x</span>
                <b>{tier.name}</b>
                <small>
                  {unlocks}
                  <br />
                  {pays}
                  <br />
                  {cap}
                </small>
              </button>
            );
          })}
        </div>
        <p className="fine tfine">
          Base points count over a rolling 12 months. Your tier follows the
          calculator; tap a tier to see what it takes to reach it.
        </p>
      </div>
    </section>
  );
}
