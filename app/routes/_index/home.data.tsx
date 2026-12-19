import type { FaqGroup } from "~/templates/FAQSection";
import { RTerm } from "~/lib/molecules/RTerm";

/** The home page's data, ported from the design's page script. */

export const IMG = "/images/v3";

/** Booking calendar for larger investors (the design's "Book a call"). */
export const BOOKING_URL = "https://calendly.com/mavryk-core";

/* ---------- hero ---------- */

export type Skyline = { city: string; src: string; tz: string };

/** Six skylines cross-fade behind the headline; the first loads first. */
export const SKYLINES: readonly Skyline[] = [
  { city: "Dubai", src: `${IMG}/sky-dubai.webp`, tz: "Asia/Dubai" },
  { city: "Hong Kong", src: `${IMG}/sky-hong-kong.webp`, tz: "Asia/Hong_Kong" },
  { city: "London", src: `${IMG}/sky-london.webp`, tz: "Europe/London" },
  { city: "Shanghai", src: `${IMG}/sky-shanghai.webp`, tz: "Asia/Shanghai" },
  { city: "Tokyo", src: `${IMG}/sky-tokyo.webp`, tz: "Asia/Tokyo" },
  { city: "New York", src: `${IMG}/sky-new-york.webp`, tz: "America/New_York" },
];

/* ---------- real assets ---------- */

export type AssetClass = "re" | "pc" | "co" | "tr" | "in" | "eq";

export const CLASSES: Record<
  AssetClass,
  { earn: string; name: string; own: string }
> = {
  re: {
    name: "Real estate",
    own: "Equity in a specific property, or a bond with real estate behind it.",
    earn: "Rent from tenants or interest on the bond, paid monthly. The Swiss hotel pays in Swiss francs, the rest in USDT.",
  },
  pc: {
    name: "Private credit",
    own: "A share of a fund that lends to established businesses.",
    earn: "Borrowers pay interest on the loans. Your share arrives monthly in USDT.",
  },
  co: {
    name: "Commodities",
    own: "Physical gold held in a vault, or whisky casks maturing in bond.",
    earn: "No monthly income. You earn if the gold price rises, or when the casks are sold.",
  },
  tr: {
    name: "Treasuries",
    own: "Short-dated US Treasury bills, held through a regulated custodian.",
    earn: "The bills earn interest from the US government, paid to you monthly in USDT.",
  },
  in: {
    name: "Infrastructure",
    own: "A share of the revenue from home batteries and EV chargers.",
    earn: "The batteries and chargers earn revenue as they run. Your share is paid in USDT.",
  },
  eq: {
    name: "Equity",
    own: "Positions in late-stage private companies, ahead of their IPO.",
    earn: "No income along the way. You earn if the shares are worth more when the company lists.",
  },
};

export const CLASS_ORDER = Object.keys(CLASSES) as AssetClass[];

export type Asset = {
  /** Label anchor on the map ("end" puts it left of the pin). */
  anchor?: "end";
  big: string;
  bs: string;
  c: AssetClass;
  lat?: number;
  lon?: number;
  /** Map label offset from the pin. */
  lx?: number;
  ly?: number;
  n: string;
  note: string;
  /** Bold part of the note (the yearly figure). */
  noteFig?: string;
  noteTail?: string;
  photo: string;
  sub?: string;
  tag: string;
};

/**
 * The example assets. None links to the app: every card (and map pin) opens
 * the "Notify me" popup naming the asset (plan 6.3 and 5.7).
 */
export const ASSETS: readonly Asset[] = [
  {
    n: "Dutch Office Building",
    c: "re",
    photo: "photo-office",
    tag: "Monthly USDT income",
    big: "6.0%",
    bs: "Est. yield",
    note: "Est. ",
    noteFig: "$60",
    noteTail: " a year per $1,000 invested.",
    lat: 52.37,
    lon: 4.9,
    lx: 12,
    ly: -8,
  },
  {
    n: "Swiss Alpine Hotel Note",
    c: "re",
    photo: "photo-chalet",
    tag: "Monthly CHF income",
    big: "6.0%",
    bs: "Est. yield",
    note: "Est. ",
    noteFig: "$60",
    noteTail: " a year per $1,000 invested.",
    lat: 46.6,
    lon: 8.0,
    lx: 12,
    ly: 14,
  },
  {
    n: "Private Credit Fund",
    c: "pc",
    photo: "photo-credit",
    tag: "Monthly USDT income",
    big: "8.0%",
    bs: "Est. yield",
    note: "Est. ",
    noteFig: "$80",
    noteTail: " a year per $1,000 invested.",
  },
  {
    n: "King's Gold",
    c: "co",
    photo: "photo-gold",
    sub: "XAUG",
    tag: "1 token = 1 gram of gold",
    big: "No minimum",
    bs: "To invest",
    note: "Backed by gold vaulted in Dubai.",
    lat: 25.2,
    lon: 55.3,
  },
  {
    n: "Scotch Whisky Casks",
    c: "co",
    photo: "photo-cask",
    tag: "Bonded in Scotland",
    big: "No minimum",
    bs: "To invest",
    note: "You own a share of the casks.",
    lat: 57.0,
    lon: -4.0,
    lx: -12,
    ly: -6,
    anchor: "end",
  },
  {
    n: "US Treasury Bill",
    c: "tr",
    photo: "photo-tbill",
    sub: "USTB",
    tag: "Monthly USDT income",
    big: "4.1%",
    bs: "Est. yield",
    note: "Est. ",
    noteFig: "$41",
    noteTail: " a year per $1,000 invested.",
    lat: 38.9,
    lon: -77.0,
  },
  {
    n: "Home Battery Income",
    c: "in",
    photo: "photo-battery",
    tag: "Earns energy revenue",
    big: "No minimum",
    bs: "To invest",
    note: "Tracks the price of the asset.",
  },
  {
    n: "Pre-IPO Equity Pool",
    c: "eq",
    photo: "photo-preipo",
    tag: "Pre-IPO access",
    big: "No minimum",
    bs: "To invest",
    note: "One set price on the Launchpad.",
  },
];

/** One carousel across every class, in class order. */
export const RAIL_ASSETS: readonly Asset[] = CLASS_ORDER.flatMap((c) =>
  ASSETS.filter((asset) => asset.c === c)
);

export const assetCount = (c: AssetClass) =>
  ASSETS.filter((asset) => asset.c === c).length;

/** The dotted world map behind the pins: runs of land dots per row. */
export const MAP = {
  cols: 138,
  rows: 50,
  step: 2.6,
  lat0: 72,
  lon0: -168,
  runs: [[[17,6],[24,1],[27,2],[31,6],[44,12],[85,1],[92,1],[95,1],[97,18],[119,4]],[[2,10],[13,4],[18,1],[20,6],[27,1],[29,1],[32,1],[35,4],[44,1],[46,10],[72,6],[88,2],[91,2],[94,36],[131,3]],[[3,31],[37,4],[45,7],[70,11],[82,54],[137,1]],[[3,28],[32,2],[37,3],[45,4],[57,2],[69,4],[74,5],[80,54]],[[1,28],[35,3],[46,3],[67,5],[73,53],[127,5]],[[3,3],[12,17],[35,4],[40,1],[67,5],[74,46],[123,1],[127,1]],[[13,18],[34,1],[36,5],[63,1],[68,1],[70,1],[73,45],[125,3]],[[15,19],[35,8],[61,2],[64,1],[68,2],[71,48],[125,2]],[[16,28],[64,55],[125,1]],[[17,23],[43,1],[63,56]],[[17,23],[41,1],[65,12],[78,1],[80,38]],[[17,21],[62,1],[64,4],[69,1],[72,4],[80,37],[120,1]],[[17,20],[62,3],[68,1],[71,1],[73,1],[75,40],[119,1]],[[18,18],[62,3],[73,1],[75,35],[113,2]],[[19,17],[65,4],[79,32],[114,1],[117,2]],[[20,15],[62,8],[79,33],[115,1]],[[20,1],[22,12],[61,11],[73,39]],[[21,1],[23,5],[33,1],[60,18],[79,5],[85,27]],[[23,5],[59,26],[86,1],[91,20]],[[24,3],[34,1],[59,20],[80,8],[92,17],[111,1]],[[25,3],[30,1],[35,1],[59,20],[81,6],[93,5],[101,5],[107,1]],[[26,5],[59,21],[81,5],[93,4],[101,5],[111,1]],[[30,3],[58,23],[82,2],[94,2],[103,4]],[[32,1],[37,1],[59,23],[94,2],[103,4]],[[34,1],[36,1],[38,4],[60,25],[94,1],[105,1]],[[35,8],[61,23],[96,1],[103,1]],[[35,10],[67,1],[69,15],[102,1],[104,1],[109,2]],[[4,1],[35,11],[69,13],[103,1],[108,2]],[[34,12],[68,13],[104,1],[107,3],[112,1],[116,1]],[[34,16],[69,11],[104,2],[109,1],[114,1],[116,4]],[[34,18],[70,10],[118,5]],[[35,17],[70,10],[111,1],[113,1],[119,1],[121,1]],[[35,16],[70,11]],[[36,14],[70,11],[115,3],[129,1]],[[37,13],[70,10],[82,2],[113,5],[119,2],[129,1]],[[38,12],[70,9],[82,2],[112,9]],[[38,11],[70,9],[82,2],[109,14]],[[38,9],[71,8],[82,1],[109,15]],[[38,8],[71,7],[109,15]],[[38,8],[72,5],[109,15]],[[38,7],[72,4],[110,4],[116,8]],[[37,7],[110,1],[118,5]],[[37,6],[119,4],[132,1]],[[37,4],[120,1],[132,1]],[[37,4],[121,1],[131,1]],[[37,3],[129,2]],[[36,4]],[[36,3]],[[37,2]],[]],
} as const; // prettier-ignore

/* ---------- calculator ---------- */

/**
 * The calculator's asset choices match the asset cards' classes (plan 6.4).
 * `g` is the assumed yearly value growth, used only when the visitor turns
 * value growth on (it is off by default).
 */
export type CalcAsset = "re" | "pc" | "in" | "tr";

export const CALC_ASSETS: Record<
  CalcAsset,
  {
    g: number;
    n: string;
    note: string;
    photo: string;
    title: string;
    y: number;
  }
> = {
  re: {
    title: "Real estate",
    n: "real estate",
    y: 0.06,
    g: 0.03,
    note: "Real estate can also rise in value. The lighter band assumes 3% a year, which is not guaranteed. Values can fall.",
    photo: "photo-office",
  },
  pc: {
    title: "Private credit",
    n: "private credit",
    y: 0.08,
    g: 0,
    note: "Pays interest. The loan amount stays the same.",
    photo: "photo-credit",
  },
  in: {
    title: "Infrastructure",
    n: "infrastructure",
    y: 0.07,
    g: 0,
    note: "Pays energy revenue. No growth in the equipment's value.",
    photo: "photo-battery",
  },
  tr: {
    title: "Treasuries",
    n: "treasuries",
    y: 0.041,
    g: 0,
    note: "Pays interest and returns the principal at maturity.",
    photo: "photo-tbill",
  },
};

export const CALC_ORDER = Object.keys(CALC_ASSETS) as CalcAsset[];

/** Shown in the calculator's note while value growth is off. */
export const GROWTH_OFF_NOTE =
  "Real estate can also rise in value. Value growth is not included.";

export const growthLabel = (g: number) =>
  `Add value growth, assumed ${Math.round(g * 100)}% a year`;

/* ---------- FAQ ---------- */

type FaqEntry = readonly [question: string, answer: string];

const VERIFY_ITEMS = [
  "Browsing and depositing: no verification needed.",
  "Trading on the secondary market: no verification needed.",
  "Buying a new offering on the Launchpad, where every buyer pays one set price: one-time verification.",
  "Receiving dividends: paid to verified wallets only.",
] as const;

/** The FAQ as text: rendered below, and the page's FAQ structured data. */
const FAQ_TEXT: ReadonlyArray<readonly [string, readonly FaqEntry[]]> = [
  [
    "Owning",
    [
      [
        "What do I actually own?",
        "You own tokens, and each token is a share in one real asset, such as a building or a loan fund. For example, if you hold 1% of a building's tokens, you receive 1% of the income it pays out to token holders each month, and 1% of the money if it is sold. That right is written into the token's legal terms. The asset itself is held by a separate company set up only for it, not by Equiteez, so you do not own the building directly and you do not manage it. Your tokens sit in your own wallet, and you can sell them to another investor at any time.",
      ],
      [
        "What are real-world assets (RWAs)?",
        "Real-world assets are physical or financial assets that exist off the blockchain: property, private credit, treasury bills, commodities like gold, and company shares. On Equiteez each asset sits in its own legal entity, and its tokens are notes issued by that entity, carrying a share of its net income.",
      ],
      [
        "What is RWA tokenization?",
        "Tokenization turns ownership of a real-world asset, such as a building, a bond or gold, into digital tokens on a blockchain. Each token is a note issued by the legal entity that holds the asset, so you can buy any amount, receive your share of its net income and sale proceeds and sell to another investor on the 24/7 orderbook.",
      ],
      [
        "How do I invest in tokenized assets?",
        "Sign up with email and a wallet is created for you. Deposit USDT or other assets from any major chain, then buy any amount, with no minimum. Dividends arrive monthly in USDT, and you can list your tokens for sale whenever you choose.",
      ],
      [
        "Do I need a crypto wallet?",
        "No. Sign up with email and a secure wallet is created for you. You control it and we never hold your assets. You can export your private keys at any time for extra security, or connect a Mavryk Wallet.",
      ],
    ],
  ],
  [
    "Money in and out",
    [
      [
        "What fees will I pay?",
        "One platform fee per trade, with the network fee already included, shown as one all-in price before you confirm. You never need crypto to pay gas yourself. Staking MVRK lowers it by up to 50%, and your staked MVRK earns rewards at the same time.",
      ],
      [
        "Can I sell whenever I want?",
        "Yes, the orderbook runs 24/7. Prices are set by buyers and sellers, so how fast you sell depends on demand for that asset.",
      ],
      [
        "How do I cash out?",
        "Sell your tokens on the orderbook for USDT. The USDT lands in your wallet, and from there you can send it to another wallet or an exchange and convert it to your own currency.",
      ],
      [
        "What if I am not verified when a dividend is paid?",
        "Dividends are paid to verified wallets only, so an unverified wallet does not receive one and the payment is not held for later. Verify before the payment date to receive dividends in USDT.",
      ],
    ],
  ],
  [
    "Rules and risk",
    [
      ["Do I need to verify my identity?", VERIFY_ITEMS.join(" ")],
      [
        "Who can invest?",
        "Equiteez will not be available in every country. New offerings on the Launchpad are open to verified investors in eligible countries. The list of eligible countries will be published before the first assets open, and each offering's documents say who can buy.",
      ],
      [
        "Is Equiteez regulated?",
        "Each asset is issued by its own legal entity, under the rules of the place where that entity is set up. The offering documents name the entity and the rules that apply. Equiteez provides the platform for the sale, trading and payouts.",
      ],
      [
        "What are the risks?",
        "You can lose money. An asset's value and income can fall, and income is not guaranteed. You can only sell when another investor buys at your price. Blockchains and smart contracts carry technical risk. Each offering's documents list its own risks, so read them before you invest.",
      ],
      [
        "How is it taxed?",
        "Tax depends on where you live. Income and gains from tokens may be taxable. Equiteez does not give tax advice, so check with a tax adviser in your country.",
      ],
      [
        "When does it launch?",
        "Equiteez is launching soon. We will announce the date for the first assets by email, so join early access to hear first.",
      ],
    ],
  ],
];

const VERIFY_ANSWER = (
  <ul>
    <li>{VERIFY_ITEMS[0]}</li>
    <li>{VERIFY_ITEMS[1]}</li>
    <li>
      Buying a new offering on the <RTerm term="Launchpad" />, where every buyer
      pays one set price: one-time verification.
    </li>
    <li>{VERIFY_ITEMS[3]}</li>
  </ul>
);

/** The FAQ as rendered: plain text answers, the verification answer as a list. */
export const FAQ: readonly FaqGroup[] = FAQ_TEXT.map(([group, items]) => [
  group,
  items.map(([question, answer]) =>
    question === "Do I need to verify my identity?"
      ? ([question, VERIFY_ANSWER] as const)
      : ([question, answer] as const)
  ),
]);

/** FAQ structured data, built from the same FAQ the page shows (plan 4.4). */
export const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_TEXT.flatMap(([, items]) =>
    items.map(([question, answer]) => ({
      "@type": "Question",
      acceptedAnswer: { "@type": "Answer", text: answer },
      name: question,
    }))
  ),
};

/** The CEO's site and organisation blocks (people come with the team section). */
export const SITE_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://equiteez.com/#website",
    name: "Equiteez",
    url: "https://equiteez.com/",
    description:
      "Own tokenized real estate, private credit, treasury bills and gold with no minimum. Monthly USDT dividends, a 24/7 orderbook and non-custodial wallets.",
    publisher: { "@id": "https://equiteez.com/#organization" },
    inLanguage: "en-US",
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://equiteez.com/#organization",
    name: "Equiteez",
    url: "https://equiteez.com",
    logo: "https://equiteez.com/logo.png",
    description:
      "Equiteez is a tokenization platform for real-world assets, built and operated by Mavryk Dynamics on Mavryk Network.",
    sameAs: [
      "https://x.com/equiteezdotcom",
      "https://www.linkedin.com/company/equiteez/",
    ],
    parentOrganization: {
      "@type": "Organization",
      name: "Mavryk Dynamics",
      url: "https://mavrykdynamics.com/",
    },
  },
] as const;
