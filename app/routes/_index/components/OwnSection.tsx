import { memo, useRef, type CSSProperties } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";

import { IMG } from "../home.data";
import { initOwn } from "../scripts/own";

const SECTION_STYLE = {
  "--ph": `url(${IMG}/how-building.webp)`,
} as CSSProperties;

/** Scroll stops of the pinned section (fractions of its scroll length). */
const STOPS = [0, 0.24, 0.5, 0.84];

const STEPS = [
  "Your token",
  "The issuing entity",
  "The asset",
  "The manager",
] as const;

const at = (
  left: number,
  top: number,
  extra?: CSSProperties
): CSSProperties => ({
  left,
  top,
  ...extra,
});

/**
 * A real asset behind every token (`#own`): scroll-driven. The stack of
 * cards turns in 3D, then flattens into the function diagram while the four
 * numbered steps open in turn (scripts/own.ts). On phones the steps are a
 * swipe row with dots that drives the same drawing.
 */
export const OwnSection = memo(function OwnSection() {
  const ref = useRef<HTMLElement>(null);
  useImperativeSection(ref, initOwn);

  return (
    <section
      aria-labelledby="own-h"
      className="own"
      id="own"
      ref={ref}
      style={SECTION_STYLE}
    >
      <div className="oa" id="o_a">
        {STOPS.map((stop) => (
          <i
            className="stop"
            key={stop}
            style={{ "--at": stop } as CSSProperties}
          />
        ))}
        <div className="opin">
          <div className="w ogrid">
            <div>
              <h2 id="own-h">A real asset behind every token</h2>
              <p className="lede">
                Each token is a note from a separate legal company that holds
                one real asset, not from Equiteez.
              </p>
              <ol className="osteps" id="o_steps">
                <li className="on open">
                  <i>01</i>
                  <div>
                    <b>Your token</b>
                    <em className="sg">Held in your own wallet</em>
                    <span className="d">
                      <span>
                        Your legal right to a part of the asset&apos;s net
                        income, and of the proceeds if it is sold. The token
                        terms set this out.
                      </span>
                    </span>
                  </div>
                </li>
                <li>
                  <i>02</i>
                  <div>
                    <b>The issuing entity</b>
                    <em className="sg">A company set up only for this asset</em>
                    <span className="d">
                      <span>
                        A ring-fenced cell of a segregated portfolio company{" "}
                        <span className="whitespace-nowrap">
                          (<RTerm term="SPC" />
                          ),
                        </span>{" "}
                        or an{" "}
                        <span className="whitespace-nowrap">
                          <RTerm term="SPV" />.
                        </span>{" "}
                        It holds the title, custody account or shares, and it
                        issues your token. It is separate from Equiteez.
                      </span>
                    </span>
                  </div>
                </li>
                <li>
                  <i>03</i>
                  <div>
                    <b>The asset</b>
                    <em className="ss">
                      Property, bonds, credit, gold and more
                    </em>
                    <span className="d">
                      <span>
                        Held by the issuing entity, off Equiteez&apos;s balance
                        sheet.
                      </span>
                    </span>
                  </div>
                </li>
                <li>
                  <i>04</i>
                  <div>
                    <b>The manager</b>
                    <em className="sy">Runs the asset day to day</em>
                    <span className="d">
                      <span>
                        An asset manager or custodian collects the income, pays
                        the asset&apos;s costs and sends your share as dividends
                        in USDT.
                      </span>
                    </span>
                  </div>
                </li>
              </ol>
              <div className="odots" id="o_dots">
                {STEPS.map((step, index) => (
                  <button
                    aria-label={`Layer ${index + 1}: ${step}`}
                    className={index === 0 ? "on" : undefined}
                    key={step}
                    type="button"
                  />
                ))}
              </div>
              {/* Plan 6.2: the sentence about Equiteez stopping is removed; nothing alarming outside /risk. */}
              <p className="oeq" id="o_eq">
                <span>
                  <b>Equiteez is not in the stack.</b>
                </span>
              </p>
            </div>
            <div aria-hidden="true" className="oscene">
              <div className="ostack" id="o_stack">
                <div className="ogs" />
                <div className="opl xasset" id="o_pA">
                  <i className="oan l" />
                </div>
                <div className="opl xpaper" id="o_pP">
                  <u>Title and offering documents</u>
                  <s />
                  <s />
                  <s />
                  <s />
                  <em />
                  <i className="oan r" />
                </div>
                <div className="opl xcell" id="o_pC">
                  <i className="oan l" />
                </div>
                <div className="opl xtoken" id="o_pT">
                  <span className="osh" />
                  <u>Example Building &middot; token</u>
                  <b>
                    1 BLDG<small>A share of net income</small>
                  </b>
                  <i className="oan r" />
                </div>
              </div>
              <div className="odia" id="o_dia">
                <i className="ovl g" style={at(-91, -188, { height: 102 })} />
                <span className="olb" style={at(-72, -152)}>
                  holds a note from
                </span>
                <i className="ovl g" style={at(-91, 42, { height: 24 })} />
                <span className="olb" style={at(-72, 41)}>
                  holds the title
                </span>
                <span className="ofl" style={at(-196, -118)}>
                  Ring-fenced, off Equiteez&apos;s balance sheet
                </span>
                <span className="ocp" style={at(6, -306)}>
                  <b>You</b>Tokens in your own wallet
                </span>
                <span className="ocp" style={at(6, -62)}>
                  <b>Issuing entity</b>SPC cell or SPV
                </span>
                <span className="ocp c" style={at(-170, 197)}>
                  The asset
                </span>
                <div
                  className="omg"
                  style={at(78, 98, { height: 64, width: 118 })}
                >
                  Manager<small>runs the asset</small>
                </div>
                <i className="ohl ar" style={at(-4, 129, { width: 82 })} />
                <i className="ovl o" style={at(136, -216, { height: 314 })} />
                <i className="ohl ar" style={at(-4, -217, { width: 142 })} />
                <span className="upill" style={at(137, 6)}>
                  USDT monthly
                </span>
                <span className="oeqn" style={at(-210, 240)}>
                  Equiteez, the platform, sits outside the ring
                </span>
              </div>
              <span className="otag" id="o_tT">
                <span>
                  <i>01</i>Your token
                </span>
              </span>
              <span className="otag l" id="o_tC">
                <span>
                  <i>02</i>Legal cell
                </span>
              </span>
              <span className="otag" id="o_tP">
                <span>Holds the title</span>
              </span>
              <span className="otag l" id="o_tA">
                <span>
                  <i>03</i>The asset
                </span>
              </span>
            </div>
            {/* the documents and the small print belong to the finished picture:
                they sit in the pinned frame and light up with the last step */}
            <div className="odocs" id="o_docs">
              <div className="docs">
                <b>Documents with every offering</b>
                <span>Offering memorandum</span>
                <span>Cell articles</span>
                <span>Token terms</span>
                <span>Valuation report</span>
                <span>Custody evidence</span>
              </div>
              <p className="fine">
                This is how most assets on Equiteez are set up. Details can
                differ from asset to asset, and each asset&apos;s offering
                documents state its exact legal terms.
              </p>
            </div>
          </div>
          <span className="ohint" id="o_hint">
            Scroll
          </span>
        </div>
      </div>
    </section>
  );
});
