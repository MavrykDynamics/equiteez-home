import clsx from "clsx";
import { memo } from "react";

/** Asset classes; `true` marks the ones in our current deal pipeline. */
const COLUMNS: ReadonlyArray<
  readonly [string, ReadonlyArray<readonly [string, boolean]>]
> = [
  [
    "Real estate",
    [
      ["Office and commercial", true],
      ["Hotels and hospitality", true],
      ["Residential and rental", false],
      ["Land and development", false],
      ["Warehouses and logistics", false],
      ["Student housing", false],
    ],
  ],
  [
    "Credit and fixed income",
    [
      ["Private credit and loans", true],
      ["Bonds and notes", true],
      ["Treasury bills and money market", false],
      ["Trade finance and invoices", false],
      ["Real estate debt", false],
      ["Equipment leasing", false],
    ],
  ],
  [
    "Equity and funds",
    [
      ["Pre-IPO and private shares", true],
      ["Listed stocks and ETFs", false],
      ["Private equity and VC", false],
      ["REITs and income funds", false],
      ["Infrastructure funds", false],
      ["Hedge funds", false],
    ],
  ],
  [
    "Alternative assets",
    [
      ["Gold and whisky casks", true],
      ["Energy and EV charging", true],
      ["Precious metals", false],
      ["Farmland and agriculture", false],
      ["Timber and forestry", false],
      ["Data centers", false],
    ],
  ],
  [
    "Sports, art and IP",
    [
      ["Sports venues and clubs", true],
      ["Art and collectibles", false],
      ["Luxury watches and cars", false],
      ["Music, film and IP royalties", false],
      ["Carbon credits", false],
      ["Fine wine", false],
    ],
  ],
];

/** "What we tokenize" (`#what`): five columns of asset classes, pipeline dotted green. */
export const WhatSection = memo(function WhatSection() {
  return (
    <section aria-labelledby="what-h" className="what" id="what">
      <div className="w">
        <div className="shead split">
          <h2 id="what-h">If it earns or holds value, we can structure it</h2>
          <p className="lede">
            Any asset with clear ownership and an independent valuation. These
            are the classes we structure today, and the list keeps growing.
          </p>
        </div>
        <div className="cols hcols" id="cols">
          {COLUMNS.map(([heading, items]) => (
            <div key={heading}>
              <h3>{heading}</h3>
              <ul>
                {items.map(([item, inPipeline]) => (
                  <li className={clsx(inPipeline && "p")} key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="fine key">
          <i />
          In our current deal pipeline. Each asset is reviewed for legal
          structure, valuation and investor eligibility before launch.
        </p>
      </div>
    </section>
  );
});
