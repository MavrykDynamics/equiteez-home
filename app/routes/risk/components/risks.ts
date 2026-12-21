export type Risk = {
  /** Anchor for the index (`#risk-<id>`). */
  id: string;
  text: string;
  title: string;
};

/** The CEO's 15 risks, in his order and words (sentence case). */
export const RISKS: readonly Risk[] = [
  {
    id: "loss",
    text: "The value of an asset and its tokens can fall. You may get back less than you put in, and you could lose all of it.",
    title: "You can lose money",
  },
  {
    id: "income",
    text: "Yields shown are estimates. Rent, interest and other income can drop, arrive late or stop, and some assets pay no income at all.",
    title: "Income is not guaranteed",
  },
  {
    id: "dividends",
    text: "Dividends are paid in USDT to wallets that have passed identity verification. A wallet that is not verified when a dividend is paid may not receive it.",
    title: "Dividends need a verified wallet",
  },
  {
    id: "token",
    text: "A token is a claim on the entity that issues it, on the terms in that offering's documents. It is not direct title to the asset, not a bank deposit, and not covered by any deposit or investor protection scheme.",
    title: "What a token is",
  },
  {
    id: "selling",
    text: "A sale needs a buyer at your price. There may be few buyers or none, the price can differ from the asset's valuation, and trading can be paused.",
    title: "Selling depends on buyers",
  },
  {
    id: "valuations",
    text: "Asset values come from periodic independent valuations. A valuation is an opinion at a point in time, and a sale may achieve less.",
    title: "Valuations are estimates",
  },
  {
    id: "assets",
    text: "Buildings can sit empty or need repairs. Borrowers can default. Gold and whisky prices move. Energy revenue depends on usage and prices. A private company may never list. Each offering's documents set out its own risks.",
    title: "Each asset has its own risks",
  },
  {
    id: "parties",
    text: "Assets rely on managers, custodians, vault operators, trustees and the issuing entity. Ring-fencing lowers the effect of one party failing but does not remove it, and recovering value can take time.",
    title: "Other parties can fail",
  },
  {
    id: "issuer",
    text: "The issuer can freeze tokens in cases such as fraud or sanctions, recover tokens from lost or stolen wallets, and change the token supply as its documents allow.",
    title: "The issuer keeps certain controls",
  },
  {
    id: "stablecoin",
    text: "Purchases and dividends use USDT, which can lose its peg or be frozen by its own issuer. Assets priced in another currency also carry exchange rate risk.",
    title: "Stablecoin and currency risk",
  },
  {
    id: "technology",
    text: "Audited smart contracts can still have flaws. Networks and bridges can have outages or be attacked, and blockchain transactions cannot be reversed.",
    title: "Technology risk",
  },
  {
    id: "wallet",
    text: "Equiteez does not hold your tokens or funds. If you lose access to your sign-in or your keys, or approve a transaction by mistake, we may not be able to help you recover your assets.",
    title: "You control your wallet",
  },
  {
    id: "rules",
    text: "Laws on tokenized assets differ by country and can change, which may limit where tokens can be offered, held or sold. Equiteez is not available in the United States or other restricted countries. Tax is your\u00a0own\u00a0responsibility.",
    title: "Rules and taxes can change",
  },
  {
    id: "platform",
    text: "Equiteez is an early stage business. Features, fees and available assets can change, and the service could be interrupted or discontinued.",
    title: "A new platform",
  },
  {
    id: "advice",
    text: "Nothing on this site is investment, legal or tax advice. Read each offering's documents, consider independent advice, and invest only what you can afford to lose.",
    title: "No advice",
  },
];
