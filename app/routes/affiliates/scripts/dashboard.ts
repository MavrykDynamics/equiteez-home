import type { ImperativeInit } from "~/hooks/useImperativeSection";

import { formatCents, formatDollars } from "./format";
import { prefersReducedMotion } from "~/lib/ui/hooks/useMediaQuery";
import { GREEN } from "~/consts/colors";

/**
 * The hero's sample affiliate dashboard, ported from the design
 * (handoff/source/affiliates/page.js, "sample dashboard"): the earned total
 * ticks up every 3.2 seconds as a new fee-share row arrives, and the chart
 * follows. Added for the CEO's site: a Live / 7D / 30D switch (the chart
 * eases to that period's sample earnings and the change line names it).
 * Under reduced motion nothing ticks or eases, as in the design.
 *
 * The script fills only what React renders once and never again (the
 * `data-imperative` leaf in Dashboard.tsx): the total, the change line, the
 * chart and the feed rows.
 */

export type DashMode = "Live" | "7D" | "30D";
export type DashboardState = { mode: DashMode };

export const DASH_MODES: readonly DashMode[] = ["Live", "7D", "30D"];

/** Sample fee-share rows: ticker, side, trade size, paid in, your share, photo. */
const FEED = [
  ["USSTK", "sell", 3300, "USDT", 22.28, "preipo"],
  ["USSTK", "buy", 100, "USSTK", 0.68, "preipo"],
  ["NRG", "sell", 2250, "USDT", 15.19, "battery"],
  ["NRG", "sell", 1950, "USDT", 13.16, "battery"],
  ["XAUG", "sell", 1200, "USDT", 0.72, "gold"],
] as const;

export type FeedRow = {
  gain: number;
  image: string;
  note: string;
  title: string;
};

export const feedRow = (index: number): FeedRow => {
  const [ticker, side, amount, paidIn, gain, photo] = FEED[index % FEED.length];
  return {
    gain,
    image: `/images/v3/photo-${photo}.webp`,
    note: `${formatDollars(amount)}, paid in ${paidIn}`,
    title: `${ticker} ${side}`,
  };
};

/** Rows shown before the first tick, newest first (the design pushes rows 0, 1, 2). */
export const INITIAL_FEED: readonly FeedRow[] = [2, 1, 0].map(feedRow);
export const START_EARNED = 3950.55;

const TICK_MS = 3200;
const EASE_MS = 500;
const POINTS = 40;
const LAST = POINTS - 1;
const ROWS = 3;
/** Sample earnings over each period (the CEO's figures). */
const SPAN = { "7D": 940, "30D": 2860 } as const;
const PERIOD: Record<DashMode, string> = {
  "30D": "in 30 days",
  "7D": "in 7 days",
  Live: "this session",
};

/** The design's live curve, in chart units (viewBox 400 x 110, y grows down). */
const liveCurve = () =>
  Array.from({ length: POINTS }, (_, i) => {
    const x = i / LAST;
    return 70 - 55 * Math.pow(x, 1.15) + Math.sin(i * 1.7) * 3;
  });

/** A period's earnings: from `earned - span` up to `earned`, in uneven steps. */
const periodValues = (earned: number, span: number) => {
  const weights = Array.from(
    { length: LAST },
    () => Math.pow(Math.random(), 2) + 0.05
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let value = earned - span;
  const values = [value];
  for (const weight of weights) {
    value += (span * weight) / total;
    values.push(value);
  }
  values[LAST] = earned;
  return values;
};

/** Earnings to chart units, over the same band the live curve uses (y 70 to 15). */
const toCurve = (values: readonly number[]) => {
  const low = values[0];
  const range = values[LAST] - low || 1;
  return values.map((value) => 70 - (55 * (value - low)) / range);
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const initDashboard: ImperativeInit<DashboardState> = (
  root,
  initialState
) => {
  const earnedEl = root.querySelector<HTMLElement>("#earned");
  const deltaEl = root.querySelector<HTMLElement>("#sess");
  const svg = root.querySelector<SVGSVGElement>("#dchart");
  const list = root.querySelector<HTMLUListElement>("#feed");
  if (!earnedEl || !deltaEl || !svg || !list) return { cleanup: () => {} };

  const reduceMotion = prefersReducedMotion();

  let mode = initialState.mode;
  let earned = START_EARNED;
  let session = 0;
  let next = INITIAL_FEED.length;
  const live = liveCurve();
  let period: number[] | null = null;
  let drawn: number[] = live.slice();
  let from: number[] = drawn;
  let easeStart = 0;
  let frame = 0;

  const draw = (points: readonly number[]) => {
    drawn = points.slice();
    const d = points
      .map(
        (y, i) =>
          `${i ? "L" : "M"}${((i / LAST) * 400).toFixed(1)} ${y.toFixed(1)}`
      )
      .join(" ");
    svg.innerHTML = `<defs><linearGradient id="dg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${GREEN}" stop-opacity=".16"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></linearGradient></defs><path d="${d} L400 110 L0 110Z" fill="url(#dg)"/><path d="${d}" fill="none" stroke="${GREEN}" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="400" cy="${points[LAST].toFixed(1)}" r="4" fill="${GREEN}"/>`;
  };

  const goal = () => (mode === "Live" || !period ? live : toCurve(period));

  const step = (now: number) => {
    const t = Math.min(1, (now - easeStart) / EASE_MS);
    const target = goal();
    draw(from.map((y, i) => y + (target[i] - y) * easeOut(t)));
    frame = t < 1 ? requestAnimationFrame(step) : 0;
  };

  /** Redraw: eased when the period changes, straight away on a tick (as in the design). */
  const render = (ease: boolean) => {
    if (ease && !reduceMotion) {
      from = drawn;
      easeStart = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(step);
    } else if (!frame) {
      draw(goal());
    }
  };

  const showTotals = () => {
    earnedEl.textContent = formatCents(earned);
    const change = mode === "Live" ? session : SPAN[mode] + session;
    deltaEl.textContent = `+${formatCents(change)} ${PERIOD[mode]}`;
  };

  const rowElement = (row: FeedRow) => {
    const item = document.createElement("li");
    const image = document.createElement("img");
    image.src = row.image;
    image.alt = "";
    image.width = 28;
    image.height = 28;
    const text = document.createElement("span");
    const title = document.createElement("b");
    title.textContent = row.title;
    const note = document.createElement("small");
    note.textContent = row.note;
    text.appendChild(title);
    text.appendChild(note);
    const gain = document.createElement("em");
    gain.textContent = `+${formatCents(row.gain)}`;
    // appendChild, not append: the Cloudflare worker types shadow Element.append.
    item.appendChild(image);
    item.appendChild(text);
    item.appendChild(gain);
    return item;
  };

  const setMode = (nextMode: DashMode) => {
    if (nextMode === mode) return;
    mode = nextMode;
    period = mode === "Live" ? null : periodValues(earned, SPAN[mode]);
    showTotals();
    render(true);
  };

  // Start from the design's first frame (idempotent: React runs this twice in development).
  list.replaceChildren(...INITIAL_FEED.map(rowElement));
  draw(live);
  if (mode !== "Live") {
    const first = mode;
    mode = "Live";
    setMode(first);
  }
  showTotals();

  const timer = reduceMotion
    ? 0
    : window.setInterval(() => {
        const row = feedRow(next);
        next += 1;
        list.insertBefore(rowElement(row), list.firstChild);
        while (list.children.length > ROWS) list.lastElementChild?.remove();

        earned += row.gain;
        session += row.gain;
        live.shift();
        live.push(
          Math.max(8, live[live.length - 1] - 1.2 + Math.random() * 0.6)
        );
        if (period) period = [...period.slice(1), earned];
        showTotals();
        render(false);
      }, TICK_MS);

  return {
    cleanup: () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
    },
    update: (state) => setMode(state.mode),
  };
};
