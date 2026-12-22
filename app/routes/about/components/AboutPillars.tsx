import type { ReactNode } from "react";

import { RTerm } from "~/lib/molecules/RTerm";

type Pillar = {
  icon: ReactNode;
  text: ReactNode;
  title: string;
  /** Card accent: green for the asset, gold for USDT income, ink for trading. */
  tone: "green" | "gold" | "ink";
};

const iconProps = {
  "aria-hidden": true,
  fill: "none",
  focusable: false,
  height: 20,
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 1.8,
  viewBox: "0 0 24 24",
  width: 20,
} as const;

const PILLARS: readonly Pillar[] = [
  {
    icon: (
      <svg {...iconProps}>
        <path d="M3 7h15a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4" />
        <circle cx="16.5" cy="14" r="1.3" />
      </svg>
    ),
    text: "Real assets with no minimum, held as tokens in your own wallet.",
    title: "Own",
    tone: "green",
  },
  {
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 8h8M12 8v9M8.5 12c0 .8 1.6 1.4 3.5 1.4s3.5-.6 3.5-1.4" />
      </svg>
    ),
    text: (
      <>
        Your share of net income, paid in <RTerm term="USDT" /> on
        income-producing&nbsp;assets.
      </>
    ),
    title: "Earn",
    tone: "gold",
  },
  {
    icon: (
      <svg {...iconProps}>
        <path d="M4 8h14l-3-3M20 16H6l3 3" />
      </svg>
    ),
    text: (
      <>
        List your tokens on the 24/7 <RTerm term="Orderbook">orderbook</RTerm>{" "}
        any hour.
      </>
    ),
    title: "Trade",
    tone: "ink",
  },
];

/** Own, earn, trade: the three things an investor does, as three cards. */
export function AboutPillars() {
  return (
    <section aria-label="Own, earn and trade" className="apillars" id="pillars">
      <div className="w">
        <ul>
          {PILLARS.map((pillar) => (
            <li className={pillar.tone} key={pillar.title}>
              <span className="ico">{pillar.icon}</span>
              <h2>{pillar.title}</h2>
              <p>{pillar.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
