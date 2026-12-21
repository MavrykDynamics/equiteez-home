import clsx from "clsx";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";

import { IMG } from "../home.data";
import { initHow, type HowState } from "../scripts/how";

type Feature = { body: ReactNode; title: string };

const FEATURES: readonly Feature[] = [
  {
    title: "One asset, one legal cell",
    body: (
      <>
        <b>One asset, one legal cell.</b> Each asset sits in its own{" "}
        <RTerm term="Ring-fenced">ring-fenced</RTerm> cell. The cell owns the
        asset, not Equiteez.
      </>
    ),
  },
  {
    title: "Split into tokens",
    body: (
      <>
        <b>Split into tokens.</b> The cell issues tokens, each a share of its
        net income. Buy any amount, with no minimum.
      </>
    ),
  },
  {
    title: "Get paid every month",
    body: (
      <>
        <b>Get paid every month.</b> The asset earns its income and pays its
        costs. Your share of what is left goes straight to your wallet in{" "}
        <span className="whitespace-nowrap">
          <RTerm term="USDT" />.
        </span>
        <span className="chips">
          <span>Every month</span>
          <span>Paid in USDT</span>
          <span>Automatic</span>
        </span>
      </>
    ),
  },
  {
    title: "Sell any hour, get paid in USDT",
    body: (
      <>
        <b>Sell any hour, get paid in USDT.</b> List on the 24/7{" "}
        <span className="whitespace-nowrap">
          <RTerm term="Orderbook">orderbook</RTerm>.
        </span>{" "}
        When a buyer matches your price, the cash lands in your wallet.
        <span className="chips">
          <span>Any hour, any day</span>
          <span>Paid in USDT</span>
          <span>Straight to your wallet</span>
        </span>
      </>
    ),
  },
];

const Plus = () => (
  <span className="plus">
    <svg aria-hidden="true" viewBox="0 0 12 12">
      <path
        d="M6 1v10M1 6h10"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  </span>
);

const Chevron = ({ d }: { d: string }) => (
  <svg aria-hidden="true" viewBox="0 0 14 14">
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  </svg>
);

const STAGE_STYLE = {
  "--ph": `url(${IMG}/how-building.webp)`,
} as CSSProperties;

/**
 * From asset to token (`#how`): four steps on one stage, where a building
 * photo splits into tokens. Up and down step through; it also plays on its
 * own until touched. On phones it is a swipe with a four-part progress bar.
 */
export const HowSection = memo(function HowSection() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(false);
  const focusRef = useRef(false);

  const onStep = useCallback((next: number, fromUser: boolean) => {
    if (fromUser) setStopped(true);
    setStep(next);
  }, []);
  const state = useMemo<HowState>(
    () => ({ count: FEATURES.length, onStep, step, stopped }),
    [onStep, step, stopped]
  );
  useImperativeSection(ref, initHow, state);

  useEffect(() => {
    if (!focusRef.current) return;
    focusRef.current = false;
    ref.current
      ?.querySelector<HTMLElement>(`#fc${step}`)
      ?.focus({ preventScroll: true });
  }, [step]);

  const go = (next: number, focus = false) => {
    focusRef.current = focus;
    onStep(next, true);
  };
  const last = FEATURES.length - 1;

  return (
    <section aria-labelledby="how-h" className="how" id="how" ref={ref}>
      <div className="w">
        <div className="box">
          <div className="xp">
            <div className="xl">
              <h2 id="how-h">From asset to token</h2>
              <div className="xp-ctrl">
                <div className="arrows">
                  <button
                    aria-label="Previous step"
                    disabled={step === 0}
                    id="xUp"
                    onClick={() => go(Math.max(0, step - 1))}
                    type="button"
                  >
                    <Chevron d="M2.5 9l4.5-4.5L11.5 9" />
                  </button>
                  <button
                    aria-label="Next step"
                    disabled={step === last}
                    id="xDn"
                    onClick={() => go(Math.min(last, step + 1))}
                    type="button"
                  >
                    <Chevron d="M2.5 5l4.5 4.5L11.5 5" />
                  </button>
                </div>
                <ol className="feats" id="feats">
                  {FEATURES.map((feature, index) => (
                    <li
                      className={clsx("feat", index === step && "on")}
                      key={feature.title}
                    >
                      <div className="ffold">
                        <div>
                          <button
                            aria-controls={`fc${index}`}
                            aria-expanded={index === step}
                            className="fbtn"
                            onClick={() => go(index, true)}
                            type="button"
                          >
                            <Plus />
                            {feature.title}
                          </button>
                        </div>
                      </div>
                      <div className="ffold">
                        <div>
                          <div
                            className="fcard"
                            id={`fc${index}`}
                            tabIndex={-1}
                          >
                            {feature.body}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <a
                className="pill light xp-go"
                data-popup="early"
                href="#early-access"
              >
                Get early access
              </a>
            </div>
            <div aria-hidden="true" className="xr">
              <div className="xbar">
                {FEATURES.map((feature, index) => (
                  <i
                    className={index <= step ? "on" : undefined}
                    key={feature.title}
                  />
                ))}
              </div>
              <div
                className="stage"
                data-s={step}
                id="stage"
                style={STAGE_STYLE}
              >
                <div className="base" />
                <div className="ring">
                  <span>Ring-fenced cell</span>
                </div>
                <div className="meta l">
                  <span>Example Building</span>
                  <b className="num">1 BLDG = $100.00</b>
                </div>
                <div className="meta r">
                  <span>Tokens you hold</span>
                  <b className="num">
                    <span className="n80">80</span>
                    <span className="n70">70</span>
                    <span className="usd">+ USDT</span>
                  </b>
                </div>
                <div className="tdots">
                  <i className="ghost" />
                  <i className="fill" />
                  <i className="glint" />
                </div>
              </div>
              <div className="read num">
                <div className={clsx("ro", step === 0 && "on")}>
                  <div>
                    <small>Example Building is owned by</small>
                    <b>Its own legal cell</b>
                  </div>
                  <span className="aside">
                    Not on Equiteez&apos;s books, and apart from every other
                    asset.
                  </span>
                </div>
                <div className={clsx("ro", step === 1 && "on")}>
                  <div>
                    <small>Your wallet</small>
                    <b>$8,000.00</b>
                  </div>
                  <span className="aside">
                    80 BLDG. Each dot is one token.
                    <br />
                    Buy as few or as many as you like.
                  </span>
                </div>
                <div className={clsx("ro", step === 2 && "on")}>
                  <div>
                    <small>Your wallet, three dividends later</small>
                    <b>
                      $8,120.00 <em>+$120.00</em>
                    </b>
                  </div>
                  <span className="aside mo">
                    <i>Jan +$40</i>
                    <i>Feb +$40</i>
                    <i>Mar +$40</i>
                  </span>
                </div>
                <div className={clsx("ro", step === 3 && "on")}>
                  <div>
                    <small>Your wallet, after selling 10 BLDG</small>
                    <b>$8,119.50</b>
                  </div>
                  <span className="aside">
                    70 BLDG + $1,119.50 USDT.
                    <br />
                    Sold Sunday 3:12 AM at the best bid, $99.95.
                  </span>
                </div>
              </div>
            </div>
          </div>
          <p className="fine">
            Example only. Figures show how a token works, not a real offering.
          </p>
        </div>
      </div>
    </section>
  );
});
