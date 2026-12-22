import clsx from "clsx";
import { memo, type ReactNode } from "react";

import { RLogo } from "~/lib/atoms/RLogo";
import { RTerm } from "~/lib/molecules/RTerm";
import { GREEN } from "~/consts/colors";

/** Line icons of the capability cards (24 x 24, stroked). */
const ICONS = {
  issue: (
    <>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10.5 14h5M13 11.5v5" />
    </>
  ),
  trade: <path d="M5 9h13l-3-3M19 15H6l3 3" />,
  lend: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M9 15l6-6M9.5 9.5h.01M14.5 14.5h.01" />
    </>
  ),
  pay: (
    <>
      <rect height="15" rx="2" width="16" x="4" y="5" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </>
  ),
  wallet: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  chain: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5" />
    </>
  ),
} as const;

const CAPABILITIES: ReadonlyArray<
  readonly [keyof typeof ICONS, ReactNode, ReactNode]
> = [
  [
    "issue",
    "Primary issuance",
    <>
      Tokenize real-world assets with automated workflows, an{" "}
      <RTerm term="SPV" /> or cell for the asset, and a fixed-price sale to
      verified buyers{" "}
      <span className="whitespace-nowrap">
        on the <RTerm term="Launchpad" />.
      </span>
    </>,
  ],
  [
    "trade",
    "Secondary markets",
    "A 24/7 orderbook with onchain settlement, so investors can buy or sell any hour, matched with other buyers and sellers.",
  ],
  [
    "lend",
    "Liquidity through lending",
    "Holders unlock cash by borrowing against their tokens instead of selling, with automated loan servicing.",
  ],
  [
    "pay",
    "Automated dividends",
    "Payouts run on schedule and reach verified holders onchain in USDT.",
  ],
  [
    "wallet",
    <>
      <RTerm term="Non-custodial" /> wallets
    </>,
    <>
      Investors keep control of their assets in wallets secured by{" "}
      <span className="whitespace-nowrap">
        <RTerm term="MPC">multi-party computation</RTerm>.
      </span>
    </>,
  ],
  [
    "chain",
    "Any-chain investors",
    "Buyers fund from any major chain in one transaction, and affiliates bring them to the platform.",
  ],
];

const PORTAL_FEATURES = [
  [
    "Assets and launches",
    "Create each asset, run its primary sale and follow every launch from one list.",
  ],
  [
    "Cap table management",
    "A live cap table of every holder, their tokens and their verification status, straight from the chain.",
  ],
  [
    "Compliance by jurisdiction",
    "Choose where each asset can be sold and set investor rules per country, applied automatically at every purchase.",
  ],
  [
    "Dividends and audit trail",
    "Pay dividends in USDT, track fees, keep documents and log every action.",
  ],
] as const;

const PORTAL_NAV = [
  "Dashboard",
  "Assets",
  "Launches",
  "Token holders",
  "Compliance",
  "Dividends",
  "Fees",
  "Documents",
  "Audit logs",
] as const;

/** Sample holders: wallet, country, tokens, verified. */
const HOLDERS = [
  ["mv1Qk7…9fT2", "AE", "12,400", true],
  ["mv1Lr2…x04B", "NL", "9,150", true],
  ["mv1Tz9…77aD", "SG", "6,000", true],
  ["mv1Pp4…c3Ke", "GB", "4,820", false],
  ["mv1Aa6…0mNs", "CH", "3,300", true],
  ["mv1Hd3…Jq81", "NG", "2,075", true],
] as const;

/**
 * "End-to-end RWA infrastructure, one platform" (`#platform`): capability
 * cards for investors, then the Company Portal (`.portal`) with a sample
 * screen. The sample company is "Harbour Row Estates" (plan 6.6).
 */
export const PlatformSection = memo(function PlatformSection() {
  return (
    <section aria-labelledby="plat-h" className="plat" id="platform">
      <div className="w">
        <div className="shead">
          <h2 id="plat-h">End-to-end RWA infrastructure, one platform</h2>
          <p className="lede">
            What your investors get, and what you run it from.
          </p>
        </div>
        <h3 className="subh">For your investors</h3>
        <div className="caps" id="caps">
          {CAPABILITIES.map(([icon, heading, text]) => (
            <div className="cap" key={icon}>
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
                viewBox="0 0 24 24"
              >
                {ICONS[icon]}
              </svg>
              <h4>{heading}</h4>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="portal">
          <div className="pcopy">
            <h3 className="subh">For you: the Company Portal</h3>
            <p className="pt">Manage your asset and investors in one place</p>
            <p className="lede">
              After launch, you run your offering from your own dashboard: who
              holds it, what was raised, what gets paid and what you tell your
              investors.
            </p>
            <ul className="pl" id="pl">
              {PORTAL_FEATURES.map(([heading, text]) => (
                <li key={heading}>
                  <b>{heading}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pshot">
            <div
              aria-label="Sample Company Portal screen"
              className="win"
              role="img"
            >
              <div className="bar">
                <i />
                <i />
                <i />
                <span>portal.equiteez.com/assets/NLOF/holders</span>
              </div>
              <div className="app">
                <aside>
                  <div className="pl-logo">
                    <RLogo isLink={false} />
                  </div>
                  <nav id="pnav">
                    {PORTAL_NAV.map((item) => (
                      <span
                        className={clsx(item === "Token holders" && "on")}
                        key={item}
                      >
                        {item}
                      </span>
                    ))}
                  </nav>
                  <div className="co">
                    <span>HR</span>Harbour Row Estates
                  </div>
                </aside>
                <div className="main">
                  <p className="crumb">Assets / Office Building</p>
                  <div className="ttl">
                    <h4>
                      Token&nbsp;holders&nbsp;<em>NLOF</em>
                    </h4>
                    <span className="btn">Pay dividend</span>
                  </div>
                  <div className="raised">
                    <span>
                      Raised <b>$2,822,000</b> of $4,150,000
                    </span>
                    <i>
                      <u style={{ width: "68%" }} />
                    </i>
                    <span>68%</span>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>Wallet</th>
                        <th>Country</th>
                        <th>Tokens</th>
                        <th>Verification</th>
                      </tr>
                    </thead>
                    <tbody id="ptab">
                      {HOLDERS.map(([wallet, country, tokens, verified]) => (
                        <tr key={wallet}>
                          <td>{wallet}</td>
                          <td>
                            <span className="cc">{country}</span>
                          </td>
                          <td>{tokens}</td>
                          <td>
                            <span className={clsx("v", !verified && "r")}>
                              {verified ? "Verified" : "In review"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="pg">
                    <span>1 to 6 of 1,284</span>
                    <span>
                      <b>1</b> 2 3 … 214
                    </span>
                  </div>
                </div>
              </div>
              <div className="toast">
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" fill={GREEN} r="8" />
                  <path
                    d="M4.5 8.2l2.3 2.3 4.7-4.8"
                    fill="none"
                    stroke="#fff"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.6"
                  />
                </svg>
                <span>
                  <b>Dividend sent</b>$18,400 USDT to 1,251 verified wallets
                </span>
              </div>
            </div>
            <p className="fine">
              Sample screen with sample data. Your portal shows your own assets,
              holders and compliance rules.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
