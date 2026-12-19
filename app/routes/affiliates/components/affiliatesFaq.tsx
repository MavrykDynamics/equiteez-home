import { CustomLink } from "~/a11y/CustomLink";
import { buildFaq, type FaqSource } from "~/templates/FAQSection";

/**
 * The Affiliate FAQ, as in the design. Two answers carry links (the CEO's
 * site): "Share Kit" opens the affiliate sign-up popup, "Tokenize" goes to
 * /tokenize.
 */
const GROUPS: FaqSource = [
  [
    "Joining",
    [
      [
        "Who can join, and do I need to invest or verify?",
        "Anyone can join except residents of the US and sanctioned countries, and the EU, UK and UAE are not open at launch. You don't need to invest, and there is no identity check to get your link and code. You verify before your first claim.",
      ],
      [
        "What if someone signs up later, or without my link?",
        "Your link is remembered for 90 days, so they can sign up any time in that window. Without the link, they can enter your code within 14 days of first connecting. Once linked, they stay linked to you for life.",
      ],
      [
        "What can I say when I promote?",
        "Promote Equiteez as a platform, not individual assets, and label your posts as paid promotion. Use the approved posts and banners in the Share Kit that comes with your link.",
        <>
          Promote Equiteez as a platform, not individual assets, and label your
          posts as paid promotion. Use the approved posts and banners in the{" "}
          <a data-popup="affiliate" href="#join">
            Share Kit
          </a>{" "}
          that comes with your link.
        </>,
      ],
    ],
  ],
  [
    "Earning and payouts",
    [
      [
        "What do I earn, and on which trades?",
        "One base point for every $1 of fees that users you invited pay on the secondary market orderbook. Launchpad purchases and your own trades don't count. Your tier multiplies your base points, and each point pays 20 cents. Points follow the fees they pay, so the more they trade, the more you earn.",
      ],
      [
        "When and how am I paid?",
        "Monthly, through a claim contract: USDT for fees on their sells, and the RWA token they bought for fees on their buys. Complete your identity check within 180 days of your first earnings to claim.",
      ],
      [
        "How much can I earn from one user?",
        "Up to $1,000 per user at Starter, $1,500 at Advocate, $2,500 at Builder and $5,000 at Partner. There is no cap at Elite.",
      ],
    ],
  ],
  [
    "Tiers and partners",
    [
      [
        "How do I move up a tier?",
        "Tiers count your base points over a rolling 12 months: 200 for Advocate, 1,000 for Builder, 5,000 for Partner and 20,000 for Elite. You move up as soon as you reach one. Each tier you reach lasts for six months, then eases down one step at most. From Builder up, one user counts for at most a quarter of a tier's base points.",
      ],
      [
        "What if I run a brokerage or want my own platform?",
        "Every affiliate is on the same five tiers, with no private rates. To run Equiteez under your own brand, see Tokenize.",
        <>
          Every affiliate is on the same five tiers, with no private rates. To
          run Equiteez under your own brand, see{" "}
          <CustomLink to="/tokenize">Tokenize</CustomLink>.
        </>,
      ],
    ],
  ],
];

/** The FAQ the page shows and its FAQPage structured data. */
export const { groups: AFFILIATE_FAQ, jsonLd: AFFILIATE_FAQ_JSON_LD } =
  buildFaq(GROUPS);
