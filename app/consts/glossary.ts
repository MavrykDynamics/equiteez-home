/**
 * The site glossary: the CEO's 9 terms, explained in a pop-up wherever the
 * word appears (RTerm). "Orderbook" and "Ring-fenced" use the zip's wording;
 * the other 7 are the CEO's.
 */
export const GLOSSARY = {
  KYC: "Know Your Customer: the identity check required before buying a new offering.",
  Launchpad:
    "Where new assets are first sold, at a fixed price, to verified investors.",
  MPC: "Multi-party computation: the wallet key is split into parts, so no single party ever holds the whole key.",
  "Non-custodial":
    "Only you control the wallet. Equiteez never holds your assets.",
  Orderbook:
    "A live list of buy and sell orders. Your sale goes through when a buyer's price meets yours.",
  "Ring-fenced":
    "Legally walled off, so the asset is kept apart from Equiteez and from every other asset.",
  SPC: "Segregated portfolio company: one company split into legally separate cells, each holding its own assets.",
  SPV: "Special purpose vehicle: a company set up only to hold an asset, kept separate from everything else.",
  USDT: "A digital dollar (Tether), designed to stay worth $1.",
} as const;

export type GlossaryTerm = keyof typeof GLOSSARY;
