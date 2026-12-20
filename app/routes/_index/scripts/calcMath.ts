import { CALC_ASSETS, type CalcAsset } from "../home.data";

/** The calculator's inputs. */
export type CalcInput = {
  a: CalcAsset;
  /** Value growth is opt-in (plan 6.4); only assets with a `g` grow. */
  growth: boolean;
  monthly: number;
  reinvest: boolean;
  start: number;
  years: number;
};

export type CalcPoint = { gr: number; inc: number; paid: number };

export type CalcResult = {
  gr: number;
  inc: number;
  /** Monthly income at the end. */
  mo: number;
  paid: number;
  pts: readonly CalcPoint[];
  total: number;
};

export const CALC_DEFAULTS: CalcInput = {
  a: "re",
  growth: false,
  monthly: 100,
  reinvest: true,
  start: 1000,
  years: 5,
};

/** The assumed yearly growth for these inputs: 0 unless growth is on. */
export const growthRate = (input: CalcInput) =>
  input.growth ? CALC_ASSETS[input.a].g : 0;

/**
 * Same formula as the live calculator: monthly steps, growth and income on
 * the balance, the monthly contribution at month end.
 */
export function simulate(input: CalcInput): CalcResult {
  const { y } = CALC_ASSETS[input.a];
  const g = growthRate(input);
  let balance = input.start;
  let paid = input.start;
  let inc = 0;
  let gr = 0;
  let cash = 0;
  const pts: CalcPoint[] = [{ gr: 0, inc: 0, paid }];

  for (let month = 1; month <= input.years * 12; month += 1) {
    const dg = (balance * g) / 12;
    const di = (balance * y) / 12;
    balance += dg;
    gr += dg;
    inc += di;
    if (input.reinvest) balance += di;
    else cash += di;
    balance += input.monthly;
    paid += input.monthly;
    pts.push({ gr, inc, paid });
  }

  return { gr, inc, mo: (balance * y) / 12, paid, pts, total: balance + cash };
}

/**
 * The sliders move on a curved scale, so small amounts get most of the
 * track and $100,000 is still reachable.
 */
export type Scale = {
  k: number;
  max: number;
  nice: (value: number) => number;
  ticks: readonly number[];
};

export const SCALES: Record<"s" | "m", Scale> = {
  s: {
    max: 100000,
    k: 6,
    nice: (v) => (v < 1000 ? 50 : v < 5000 ? 100 : v < 25000 ? 500 : 1000),
    ticks: [0, 1000, 10000, 100000],
  },
  m: {
    max: 5000,
    k: 5,
    nice: (v) => (v < 500 ? 25 : v < 2000 ? 50 : 100),
    ticks: [0, 100, 500, 2000, 5000],
  },
};

/** Slider position (0 to 1) to an amount, rounded to a nice step. */
export const toValue = (scale: Scale, t: number) => {
  const v = (scale.max * (Math.exp(scale.k * t) - 1)) / (Math.exp(scale.k) - 1);
  const step = scale.nice(v);
  return Math.min(scale.max, Math.round(v / step) * step);
};

/** Amount to slider position (0 to 1). */
export const toPosition = (scale: Scale, v: number) =>
  Math.log(
    1 +
      (Math.min(scale.max, Math.max(0, v)) / scale.max) *
        (Math.exp(scale.k) - 1)
  ) / scale.k;

/** Whole dollars: "$10,000". */
export { formatDollars as money } from "~/lib/utils/money";

export const shortMoney = (v: number) =>
  v >= 1000 ? `$${v / 1000}k` : `$${v}`;

/** Typed amounts: whole dollars (cents dropped), digits only, 0 to 10,000,000. */
export const parseAmount = (value: string) =>
  Math.max(
    0,
    Math.min(
      10000000,
      parseInt(value.split(".")[0].replace(/[^0-9]/g, ""), 10) || 0
    )
  );
