import { formatCents, formatDollars } from "./format";

/**
 * The affiliate calculator's maths, ported unchanged from the design
 * (handoff/source/affiliates/page.js: FEE, PT, the tier table T and calc()).
 * It uses an example fee, as the program terms do; every figure follows from
 * the two sliders and the tier the visitor taps. Pure functions only: React
 * renders every figure, so the server render already shows the defaults.
 */

/** Example trading fee: 2% of the amount traded. */
const FEE = 0.02;
/** What one point pays: 20 cents. */
const PT = 0.2;

export type Tier = {
  /** Payout cap per user; Infinity at Elite. */
  cap: number;
  /** Base points needed (rolling 12 months). */
  from: number;
  multiplier: number;
  name: string;
  /** "Unlocks at ..." wording. */
  unlocks: string;
};

export const TIERS: readonly Tier[] = [
  { cap: 1000, from: 0, multiplier: 1, name: "Starter", unlocks: "Sign-up" },
  {
    cap: 1500,
    from: 200,
    multiplier: 1.25,
    name: "Advocate",
    unlocks: "200 base points",
  },
  {
    cap: 2500,
    from: 1000,
    multiplier: 1.5,
    name: "Builder",
    unlocks: "1,000 base points",
  },
  {
    cap: 5000,
    from: 5000,
    multiplier: 1.75,
    name: "Partner",
    unlocks: "5,000 base points",
  },
  {
    cap: Infinity,
    from: 20000,
    multiplier: 2,
    name: "Elite",
    unlocks: "20,000 base points",
  },
];

/** Users slider: 1 to 100, default 20. */
export const USERS_RANGE = { default: 20, max: 100, min: 1 } as const;
/** Trade slider position: 0 to 100, default 50 ($10,000 a year). */
export const TRADE_RANGE = { default: 50, max: 100, min: 0 } as const;

/** Trade slider position (0-100) to a yearly amount, $1,000 to $100,000, on a log scale with round steps. */
export function tradeFromSlider(position: number) {
  const value = 1000 * Math.pow(100, position / 100);
  const step =
    value < 5000 ? 250 : value < 20000 ? 500 : value < 50000 ? 1000 : 5000;
  return Math.round(value / step) * step;
}

/** One tier's card text: "Unlocks at ...", pay per $1 of fees, cap. */
export const tierDetails = (tier: Tier) =>
  [
    `Unlocks at ${tier.unlocks.toLowerCase()}`,
    `${formatCents(PT * tier.multiplier)} per\u00a0$1\u00a0of\u00a0fees`,
    tier.cap === Infinity
      ? "No cap"
      : `Up to ${formatDollars(tier.cap)} per\u00a0user`,
  ] as const;

export type CalculatorResult = {
  /** Base points, e.g. "4,000". */
  basePoints: string;
  /** Width of the progress bar to the next tier, 0-100. */
  barPercent: number;
  /** Index of the tier the visitor reaches. */
  current: number;
  month: string;
  /** Under the progress bar: what it takes to reach the next (or tapped) tier. */
  note: string;
  /** "Partner 1.75x", or "Top tier". */
  nextLabel: string;
  /** "Builder 1.5x". */
  nowLabel: string;
  perUser: string;
  /** "$10,000". */
  trade: string;
  /** The one-trade strip: multiplier, tier, points from $20 of fees, payout. */
  unit: { multiplier: string; payout: string; points: string; tier: string };
  /** "20 users" / "1 user". */
  usersLabel: string;
  year: string;
};

/** The design's calc(): `users` and the yearly `trade` per user, `picked` the tapped tier (or null). */
export function calculate(
  users: number,
  trade: number,
  picked: number | null
): CalculatorResult {
  const base = users * trade * FEE;
  let current = 0;
  TIERS.forEach((tier, index) => {
    if (base >= tier.from) current = index;
  });

  const tier = TIERS[current];
  const perUser = Math.min(trade * FEE * tier.multiplier * PT, tier.cap);
  const year = perUser * users;
  const next: Tier | undefined = TIERS[current + 1];
  const pickedTier = picked != null ? TIERS[picked] : undefined;
  const target = pickedTier ?? next;

  let note: string;
  if (target && target.from > base) {
    const need = Math.ceil(target.from / (trade * FEE));
    note = `${Math.round(target.from - base).toLocaleString("en-US")} more base points to reach ${target.name}. That is about ${need} users each trading ${formatDollars(trade)} a year. ${target.cap === Infinity ? "No cap per user." : `Up to ${formatDollars(target.cap)} per user.`}`;
  } else {
    note = `${tier.cap === Infinity ? "No cap per user." : `Up to ${formatDollars(tier.cap)} per user at ${tier.name}.`}${picked != null && picked < current ? ` You are already past ${TIERS[picked].name}.` : ""}`;
  }

  const unitTier = pickedTier ?? tier;

  return {
    barPercent: next
      ? Math.min(100, ((base - tier.from) / (next.from - tier.from)) * 100)
      : 100,
    basePoints: Math.round(base).toLocaleString("en-US"),
    current,
    month: formatDollars(year / 12),
    nextLabel: next ? `${next.name} ${next.multiplier}x` : "Top tier",
    note,
    nowLabel: `${tier.name} ${tier.multiplier}x`,
    perUser: formatDollars(perUser),
    trade: formatDollars(trade),
    unit: {
      multiplier: `${unitTier.multiplier}x`,
      payout: "$" + (20 * unitTier.multiplier * PT).toFixed(2),
      points: String(+(20 * unitTier.multiplier).toFixed(1)),
      tier: unitTier.name,
    },
    usersLabel: users === 1 ? "1 user" : `${users} users`,
    year: formatDollars(year),
  };
}
