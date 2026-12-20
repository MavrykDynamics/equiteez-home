import { memo, useRef, useState, type KeyboardEvent } from "react";

import { RTerm } from "~/lib/molecules/RTerm";
import { RSlider } from "~/lib/organisms/RSlider";
import { GOLD } from "~/consts/colors";

import {
  DEALS,
  PHOTO_HEIGHT,
  PHOTO_WIDTH,
  PHOTOS,
  formatCount,
  formatMoney,
} from "./deals";

const COLS = 20;
const ROWS = 8;
const DOTS = Array.from({ length: COLS * ROWS }, (_, i) => i);

/**
 * "Turn part of your asset into capital" (`#deal`): pick one of six example
 * assets, drag the share slider, read the result, then the three steps
 * (`.flow`). React state; every number comes from the example in deals.tsx.
 */
export const DealSection = memo(function DealSection() {
  const pickerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const deal = DEALS[index];
  const [share, setShare] = useState(
    deal.fixed === undefined ? deal.def / 100 : 0
  );
  const r = deal.calc(share);
  const offered = Math.round((1 - r.keep) * DOTS.length);

  const pick = (next: number) => {
    const nextDeal = DEALS[next];
    setIndex(next);
    if (nextDeal.fixed === undefined) setShare(nextDeal.def / 100);
  };

  const onPickerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : DEALS.length - 1;
    const next = (index + step) % DEALS.length;
    pick(next);
    pickerRef.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <section aria-labelledby="deal-h" className="deal" id="deal">
      <div className="w">
        <div className="shead">
          <h2 id="deal-h">Turn part of your asset into capital</h2>
          <p className="lede">
            Offer a share of the asset as tokens. Investors worldwide buy them,
            and the capital comes back to you. Pick an asset and move the
            slider.
          </p>
        </div>
        {/* Arrow keys are handled on the group; each radio is a button. */}
        {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
        <div
          aria-label="Example asset"
          className="picker"
          id="picker"
          onKeyDown={onPickerKeyDown}
          ref={pickerRef}
          role="radiogroup"
        >
          {DEALS.map((d, i) => (
            <button
              aria-checked={i === index}
              className="pk"
              key={d.tab}
              onClick={() => pick(i)}
              role="radio"
              // One tab stop for the group, as in the site's other radio groups.
              tabIndex={i === index ? 0 : -1}
              type="button"
            >
              <img
                alt=""
                height={PHOTO_HEIGHT}
                loading="lazy"
                src={PHOTOS[d.photo]}
                width={PHOTO_WIDTH}
              />
              {d.tab}
            </button>
          ))}
        </div>
        <div className="builder">
          <div className="say">
            <p className="line" id="dLine">
              {r.line}
            </p>
            <div className="share" hidden={!!deal.fixed} id="shareBox">
              <div className="sh">
                <span id="shareLab">
                  {deal.fixed === undefined ? deal.lab : ""}
                </span>
                <b className="num" id="shareVal">
                  {deal.fixed === undefined
                    ? `${Math.round(share * 100)}%`
                    : ""}
                </b>
              </div>
              {deal.fixed === undefined ? (
                <RSlider
                  aria-label="Share to offer"
                  getAriaValueText={(value) => `${value}%`}
                  id="share"
                  max={deal.max}
                  min={deal.min}
                  onValueChange={(value) => setShare(value / 100)}
                  value={Math.round(share * 100)}
                />
              ) : null}
              <div className="sl num">
                <span id="shMin">
                  {deal.fixed === undefined ? `${deal.min}%` : ""}
                </span>
                <span id="shMax">
                  {deal.fixed === undefined ? `${deal.max}%` : ""}
                </span>
              </div>
            </div>
            <p className="fixed" hidden={!deal.fixed} id="fixedNote">
              {deal.fixed}
            </p>
          </div>
          <div className="flow">
            <div className="st s1">
              <span className="n">1</span>
              <div className="ph">
                <img
                  alt=""
                  height={PHOTO_HEIGHT}
                  id="dImg"
                  loading="lazy"
                  src={PHOTOS[deal.photo]}
                  width={PHOTO_WIDTH}
                />
              </div>
              <h3 id="dName">{deal.name}</h3>
              <dl>
                <div>
                  <dt id="dValL">{deal.vL}</dt>
                  <dd className="num" id="dVal">
                    {formatMoney(deal.v)}
                  </dd>
                </div>
                <div>
                  <dt id="dTermL">{deal.tL}</dt>
                  <dd className="num" id="dTerm">
                    {deal.t}
                  </dd>
                </div>
              </dl>
            </div>
            <div aria-hidden="true" className="arrow">
              <span>Split into tokens</span>
            </div>
            <div className="st s2">
              <span className="n">2</span>
              <h3>Tokens</h3>
              <svg
                aria-label="Share of the asset offered as tokens"
                className="grid"
                id="dGrid"
                role="img"
                viewBox={`0 0 ${COLS * 10} ${ROWS * 12.5}`}
              >
                {DOTS.map((i) => {
                  const col = i % COLS;
                  const row = Math.floor(i / COLS);
                  const order = col * ROWS + row;
                  return (
                    <circle
                      cx={col * 10 + 5}
                      cy={row * 12.5 + 6}
                      key={i}
                      r="3.6"
                      style={{
                        fill: order >= DOTS.length - offered ? GOLD : "#d7dddb",
                        transition: `fill .35s ${col * 12}ms`,
                      }}
                    />
                  );
                })}
              </svg>
              <p className="big num" id="dTokens">
                {formatCount(r.tok)}
              </p>
              <p className="small" id="dTokenNote">
                {(r.tokL ?? "tokens at $100 each") + ". " + r.note + "."}
              </p>
              <div className="leg">
                <span hidden={r.keep === 0}>
                  <i className="lk" />
                  <b id="legKeep">
                    {Math.round(r.keep * 100)}% {r.keepL.toLowerCase()}
                  </b>
                </span>
                <span>
                  <i className="lo" />
                  <b id="legOffer">
                    {Math.round((1 - r.keep) * 100)}% {r.offL.toLowerCase()}
                  </b>
                </span>
              </div>
            </div>
            <div aria-hidden="true" className="arrow two">
              <span>Tokens out</span>
              <span>USDT back</span>
            </div>
            <div className="st s3">
              <span className="n">3</span>
              <h3>Investors worldwide</h3>
              <p className="small">
                Retail and professional investors, where permitted, buying any
                amount from any wallet.
              </p>
              <ul className="gets">
                <li>
                  <b className="num" id="dIncome">
                    {r.inc}
                  </b>
                  <span id="dIncomeL">{r.incL}</span>
                </li>
                <li>
                  <b>24/7 trading</b>
                  <span>
                    On the <RTerm term="Orderbook">orderbook</RTerm>, after the
                    sale closes
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className="dout">
            <div className="o main">
              <span>Capital you receive</span>
              <b className="num" id="oRaise">
                {formatMoney(r.raise)}
              </b>
            </div>
            <div className="o">
              <span id="o2L">{r.o2L}</span>
              <b className="num" id="o2">
                {r.o2}
              </b>
            </div>
            <div className="o">
              <span id="o3L">{r.o3L}</span>
              <b className="num" id="o3">
                {r.o3}
              </b>
            </div>
            <a className="pill" href="#book">
              Book a free call
            </a>
          </div>
        </div>
        <p className="fine dfine">
          Example deal for each asset type. Illustration only, not a forecast.
          Your raise, terms and token price are set with you after the asset
          review.
        </p>
      </div>
    </section>
  );
});
