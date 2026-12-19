import type { ReactNode } from "react";

import { RTerm } from "~/lib/molecules/RTerm";

type Rule = readonly [label: string, title: string, text: ReactNode];

const EARN: readonly Rule[] = [
  [
    "Earn on",
    "Secondary market trades",
    <>
      Every <RTerm term="Orderbook">orderbook</RTerm> buy or sell by a user you
      invited. <RTerm term="Launchpad" /> buys and your own trades don&apos;t
      count.
    </>,
  ],
  [
    "Every asset",
    "One base point per $1 of fees",
    "Each $1 of fees a user you invited pays earns you one base point.",
  ],
  [
    "Fee share",
    "More fees, more points",
    "Your points follow the fees the users you invited pay, so the more they trade, the more you earn.",
  ],
  [
    "Your tier",
    "Multiplies your points",
    "Your tier multiplies your base points from 1x at Starter to 2x at Elite, and each point pays 20 cents.",
  ],
];

const PAID: readonly Rule[] = [
  [
    "Paid in",
    "USDT and RWA tokens",
    "USDT for fees on the sells of users you invited, and the token they bought for fees on their buys.",
  ],
  [
    "Payout",
    "Monthly claim",
    "Claim once a month in the app. Verify your identity within 180 days of your first earnings to claim.",
  ],
  [
    "Moving up",
    "Instant upgrades",
    "You move up the moment you qualify, and each tier you reach lasts for six months.",
  ],
  [
    "How long",
    "As long as they trade",
    "A user you invited stays linked to you for life. You earn until you reach your cap for that user.",
  ],
];

const RuleList = ({ rules }: { rules: readonly Rule[] }) => (
  <dl className="rl">
    {rules.map(([label, title, text]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>
          <b>{title}</b>
          {text}
        </dd>
      </div>
    ))}
  </dl>
);

/** Rules (`#rules`): how you earn and how you get paid (two screens on phones). */
export function RulesSection() {
  return (
    <section aria-labelledby="rules-h" className="sec rules" id="rules">
      <div className="w">
        <h2 className="sr" id="rules-h">
          How you earn and how you get paid
        </h2>
        <div className="rgrid">
          <div>
            <h3>How you earn</h3>
            <RuleList rules={EARN} />
          </div>
          <div>
            <h3>How you get paid</h3>
            <RuleList rules={PAID} />
          </div>
        </div>
        <p className="fine rfine">
          Estimates only, based on the official program terms of December 8,
          paid on secondary market trades only. Figures use an example fee, and
          final fees are set per asset. Points follow the fee each user actually
          pays, after any MVRK staking discount. Your tier, the cap per user and
          the rates can all change what you are paid. Promote Equiteez, not
          individual assets. Nothing is paid on your own trades.
        </p>
      </div>
    </section>
  );
}
