import type { ReactNode } from "react";
import { formatDollars } from "~/lib/utils/money";

/** The six example photos, also used by the hero and the closing section. */
export const PHOTOS = {
  battery: "/images/v3/photo-battery.webp",
  cask: "/images/v3/photo-cask.webp",
  chalet: "/images/v3/photo-chalet.webp",
  credit: "/images/v3/photo-credit.webp",
  gold: "/images/v3/photo-gold.webp",
  office: "/images/v3/photo-office.webp",
} as const;

/** Intrinsic size of every photo above. */
export const PHOTO_WIDTH = 640;
export const PHOTO_HEIGHT = 328;

/** $25M, $1.5M, $13,000 (the design's money format). */
export const formatMoney = (v: number) =>
  v >= 1e9
    ? "$" + (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + "B"
    : v >= 1e6
      ? "$" + +(v / 1e6).toFixed(2) + "M"
      : formatDollars(v);

export const formatCount = (v: number) => Math.round(v).toLocaleString("en-US");

const pct = (share: number) => Math.round(share * 100);

export type DealResult = {
  inc: string;
  incL: string;
  /** Share the owner keeps, 0 to 1. */
  keep: number;
  keepL: string;
  /** The sentence above the slider. */
  line: ReactNode;
  note: string;
  o2: string;
  o2L: string;
  o3: string;
  o3L: string;
  offL: string;
  raise: number;
  tok: number;
  tokL?: string;
};

type DealBase = {
  calc: (share: number) => DealResult;
  name: string;
  photo: keyof typeof PHOTOS;
  t: string;
  tab: string;
  tL: string;
  v: number;
  vL: string;
};

/** An example with a share slider (`min`/`max`/`def` in percent). */
type SliderDeal = DealBase & {
  def: number;
  fixed?: undefined;
  lab: string;
  max: number;
  min: number;
};

/** An example tokenized in full: no slider, a note instead. */
type FixedDeal = DealBase & { fixed: string };

export type Deal = SliderDeal | FixedDeal;

/**
 * The deal builder's six examples. Every number is worked out from the
 * example, nothing is a placeholder.
 */
export const DEALS: readonly Deal[] = [
  {
    tab: "Real estate",
    photo: "office",
    name: "Your office building",
    vL: "Property value",
    v: 25e6,
    tL: "Net rent a year",
    t: "$1.5M (6%)",
    min: 10,
    max: 49,
    def: 40,
    lab: "How much to offer",
    calc: (s) => {
      const r = 25e6 * s;
      return {
        raise: r,
        tok: r / 100,
        line: (
          <>
            Offer <em>{pct(s)}%</em> of a $25M building. Investors receive{" "}
            {pct(s)}% of the rent, about{" "}
            <span className="g">{formatMoney(1.5e6 * s)} a year</span>, and you
            keep the rest and stay in control.
          </>
        ),
        inc: formatMoney(1.5e6 * s) + " a year",
        incL: "Rent, paid monthly in USDT",
        o2: pct(1 - s) + "%",
        o2L: "You keep, and stay in control",
        o3: "6% a year",
        o3L: "Rent to investors, paid monthly",
        keep: 1 - s,
        keepL: "You keep",
        offL: "You offer",
        note: "Each token is a share of the building's net income",
      };
    },
  },
  {
    tab: "Hotel",
    photo: "chalet",
    name: "Your hotel",
    vL: "Hotel value",
    v: 40e6,
    tL: "Note terms",
    t: "6% fixed, 5 years",
    min: 10,
    max: 40,
    def: 30,
    lab: "Note size, of the hotel's value",
    calc: (s) => {
      const r = 40e6 * s;
      return {
        raise: r,
        tok: r / 100,
        line: (
          <>
            Raise a <em>{formatMoney(r)} note</em> against a $40M hotel to fund
            an expansion. Investors earn fixed interest, about{" "}
            <span className="g">{formatMoney(r * 0.06)} a year</span>, and you
            keep full ownership.
          </>
        ),
        inc: formatMoney(r * 0.06) + " a year",
        incL: "Fixed interest, paid monthly",
        o2: "100%",
        o2L: "Ownership stays with you",
        o3: "6% a year",
        o3L: "Fixed interest, paid monthly",
        keep: 1 - s,
        keepL: "Not financed",
        offL: "Note",
        note: "Each token is a note paid from hotel income",
      };
    },
  },
  {
    tab: "Private credit",
    photo: "credit",
    name: "Your loan book",
    vL: "Loan book",
    v: 20e6,
    tL: "Borrowers pay",
    t: "11% a year",
    min: 50,
    max: 90,
    def: 80,
    lab: "Share investors fund",
    calc: (s) => {
      const r = 20e6 * s;
      return {
        raise: r,
        tok: r / 100,
        line: (
          <>
            Investors fund <em>{pct(s)}%</em> of a $20M loan book and earn 8% a
            year, about <span className="g">{formatMoney(r * 0.08)}</span>. You
            keep originating, servicing and the spread.
          </>
        ),
        inc: formatMoney(r * 0.08) + " a year",
        incL: "Interest, paid monthly",
        o2: pct(1 - s) + "%",
        o2L: "Your own capital in the pool",
        o3: "8% a year",
        o3L: "Interest to investors, paid monthly",
        keep: 1 - s,
        keepL: "You fund",
        offL: "Investors fund",
        note: "Each token is a share of the loan pool",
      };
    },
  },
  {
    tab: "Gold",
    photo: "gold",
    name: "Your gold reserve",
    vL: "100 kg of gold",
    v: 13e6,
    tL: "Example gold price",
    t: "$130 per gram",
    fixed: "Gold is tokenized in full: one token for each gram in the vault.",
    calc: () => ({
      raise: 13e6,
      tok: 1e5,
      tokL: "tokens, 1 gram of gold each",
      line: (
        <>
          Put 100 kg of vaulted gold onchain as <em>100,000 tokens</em> of one
          gram each. Gold pays no income, so holders{" "}
          <span className="g">trade the price</span>.
        </>
      ),
      inc: "The gold price",
      incL: "No income, value follows gold",
      o2: "100%",
      o2L: "Offered to investors",
      o3: "The gold price",
      o3L: "No income, value follows gold",
      keep: 0,
      keepL: "You keep",
      offL: "You tokenize",
      note: "Each token is one gram of gold in the vault",
    }),
  },
  {
    tab: "Whisky casks",
    photo: "cask",
    name: "Your cask collection",
    vL: "500 casks",
    v: 3e6,
    tL: "Planned sale",
    t: "In about 5 years",
    fixed:
      "The casks are offered in full. Holders are paid when they are sold or bottled.",
    calc: () => ({
      raise: 3e6,
      tok: 3e4,
      line: (
        <>
          Sell <em>500 maturing casks</em> to investors as tokens. They hold
          while the whisky ages, and are{" "}
          <span className="g">paid when the casks are sold</span> or bottled.
        </>
      ),
      inc: "Sale proceeds",
      incL: "Paid when the casks are sold",
      o2: "100%",
      o2L: "Offered to investors",
      o3: "Sale proceeds",
      o3L: "Paid when the casks are sold",
      keep: 0,
      keepL: "You keep",
      offL: "You offer",
      note: "Each token is a share of the casks",
    }),
  },
  {
    tab: "Energy",
    photo: "battery",
    name: "Your charging network",
    vL: "Network value",
    v: 10e6,
    tL: "Net revenue a year",
    t: "$900,000 (9%)",
    min: 10,
    max: 50,
    def: 50,
    lab: "Share of revenue to sell",
    calc: (s) => {
      const r = 10e6 * s;
      return {
        raise: r,
        tok: r / 100,
        line: (
          <>
            Sell <em>{pct(s)}%</em> of a $10M network&apos;s revenue. Investors
            receive about{" "}
            <span className="g">{formatMoney(9e5 * s)} a year</span>, and you
            keep operating the network.
          </>
        ),
        inc: formatMoney(9e5 * s) + " a year",
        incL: "Revenue share, paid monthly",
        o2: pct(1 - s) + "%",
        o2L: "You keep, and keep operating it",
        o3: "9% a year",
        o3L: "Revenue share, paid monthly",
        keep: 1 - s,
        keepL: "You keep",
        offL: "You offer",
        note: "Each token is a share of project revenue",
      };
    },
  },
];
