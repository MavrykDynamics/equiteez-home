import type { ReactNode } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { RTerm } from "~/lib/molecules/RTerm";
import type { JsonLd } from "~/lib/utils/pageMeta";
import type { FaqGroup } from "~/templates/FAQSection";

const CERTIK_URL = "https://skynet.certik.com/projects/mavryk-network";

/**
 * [question, answer as plain text, answer as rendered (when it has a link or
 * a glossary term)]. The plain text feeds the FAQ structured data.
 */
type Entry = readonly [question: string, text: string, node?: ReactNode];

const GROUPS: ReadonlyArray<readonly [string, readonly Entry[]]> = [
  [
    "How it works",
    [
      [
        "How does asset tokenization work?",
        "We help set up an SPV or SPC cell that holds your asset. That entity issues tokens, each a share of its net income and any sale proceeds. Investors buy them on the Equiteez Launchpad, trade them on the 24/7 orderbook and receive dividends in USDT.",
        <>
          We help set up an SPV or <RTerm term="SPC" /> cell that holds your
          asset. That entity issues tokens, each a share of its net income and
          any sale proceeds. Investors buy them on the Equiteez Launchpad, trade
          them on the 24/7 orderbook and receive dividends in USDT.
        </>,
      ],
      [
        "How much does it cost to tokenize an asset?",
        "No upfront platform fee. Equiteez earns when your asset sells on the Launchpad and when its tokens trade. Any other costs, such as legal and structuring, are third-party fees passed through at cost, with no markup. We keep them lean, then itemize and agree them with you during the asset review.",
      ],
      [
        "How long does tokenization take?",
        "Our target is 8 to 12 weeks from the first call to a live sale: about a week for the asset review, then structuring, token issuance and the primary sale.",
      ],
      [
        "What do I need to get started?",
        "Clear ownership of the asset, an independent valuation and a legal path to hold it in its own entity. Book a free call and we review the asset in about a week, then come back with a pricing proposal.",
      ],
      [
        "Which assets can be tokenized?",
        "Real estate, hotels, private credit, bonds, treasury bills, pre-IPO shares, funds, gold, whisky casks, energy and more. If an asset has clear ownership, an independent valuation and a legal path to hold it in its own entity, we can usually structure it.",
      ],
    ],
  ],
  [
    "Investors and compliance",
    [
      [
        "Who handles investor checks and compliance?",
        "We do, through the platform. Launchpad buyers verify their identity once, and you choose where your asset can be sold and set investor rules per country. Those rules are applied automatically at every Launchpad purchase.",
      ],
      [
        "Who can invest in my tokenized asset?",
        "Retail and professional investors around the world, where permitted. They fund from any major chain, and our affiliates bring new buyers to the platform. After the sale, investors trade your tokens with each other on the 24/7 orderbook, with no verification needed to trade.",
      ],
      [
        "How are dividends paid to my investors?",
        "You schedule each payout in the Company Portal and it is paid in USDT straight to holders' verified wallets. There are no bank transfers to run or spreadsheets to reconcile.",
      ],
    ],
  ],
  [
    "After launch",
    [
      [
        "What happens after the sale closes?",
        "Your tokens list on the 24/7 orderbook, so investors can trade with each other without coming back to you. Dividends go out in USDT, and holders can borrow against their tokens.",
      ],
      [
        "What can I track once my asset is live?",
        "The Company Portal shows your raise, a live register of token holders, trading activity, dividends, fees and documents, with an audit log of every action.",
      ],
      [
        "Can I sell under my own brand?",
        "Yes. Most owners start by listing on Equiteez. From there you can open a branded store inside Equiteez, or run your own white-label platform on the same audited contracts.",
      ],
      [
        "Is the technology audited?",
        "Yes. The core smart contracts are audited by CertiK. Trades settle wallet to wallet through the contracts, so Equiteez never holds investor funds. View the CertiK report.",
        <>
          Yes. The core smart contracts are audited by CertiK. Trades settle
          wallet to wallet through the contracts, so Equiteez never holds
          investor funds.{" "}
          <CustomLink to={CERTIK_URL}>View the CertiK report</CustomLink>.
        </>,
      ],
    ],
  ],
];

/** "Tokenization FAQ": 12 questions in 3 groups, for FAQSection. */
export const FAQ_GROUPS: readonly FaqGroup[] = GROUPS.map(
  ([group, entries]) =>
    [
      group,
      entries.map(
        ([question, text, node]) => [question, node ?? text] as const
      ),
    ] as const
);

/** The same questions as schema.org FAQPage structured data. */
export const FAQ_JSON_LD: JsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: GROUPS.flatMap(([, entries]) =>
    entries.map(([question, text]) => ({
      "@type": "Question",
      acceptedAnswer: { "@type": "Answer", text },
      name: question,
    }))
  ),
};
