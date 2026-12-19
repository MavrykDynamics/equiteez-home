/**
 * The diagram engine behind the Security page's canvases, ported from the
 * design with the same geometry and timing. The canvas draws shapes and dots
 * only; every word is HTML positioned over it (`.lb` labels), and each
 * diagram's container carries `role="img"` with a full `aria-label`.
 *
 * Nothing here runs at import time; every function works on what it is given.
 */

export type Point = [number, number];
/** One cubic segment: start, two control points, end. */
export type Segment = [Point, Point, Point, Point];
export type Ctx = CanvasRenderingContext2D;

export const GREEN = "#1b6252";
export const GREEN_ON_DARK = "#8fbcae";
export const GOLD = "#e9b308";
export const INK = "#0a0a0a";

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (k: number) => k * k * (3 - 2 * k);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Whether the visitor asked for reduced motion (read when a diagram starts). */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Starts a rounded-rectangle path. */
export const rr = (
  x: Ctx,
  a: number,
  b: number,
  w: number,
  h: number,
  r: number
) => {
  x.beginPath();
  if (x.roundRect) x.roundRect(a, b, w, h, r);
  else x.rect(a, b, w, h);
};

export const dot = (x: Ctx, a: number, b: number, r: number, c: string) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(a, b, r, 0, 6.2832);
  x.fill();
};

/** A point on a cubic curve. */
export const cub = (
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  k: number
): Point => {
  const m = 1 - k;
  return [
    m * m * m * a[0] +
      3 * m * m * k * b[0] +
      3 * m * k * k * c[0] +
      k * k * k * d[0],
    m * m * m * a[1] +
      3 * m * m * k * b[1] +
      3 * m * k * k * c[1] +
      k * k * k * d[1],
  ];
};

/** A straight segment written as a cubic. */
export const seg = (a: Point, b: Point): Segment => [
  a,
  [lerp(a[0], b[0], 0.33), lerp(a[1], b[1], 0.33)],
  [lerp(a[0], b[0], 0.67), lerp(a[1], b[1], 0.67)],
  b,
];

/** A horizontal S-curve from a to b. */
export const hcv = (a: Point, b: Point): Segment => {
  const m = (a[0] + b[0]) / 2;
  return [a, [m, a[1]], [m, b[1]], b];
};

export type Path = {
  /** Total length. */
  L: number;
  /** The point at a distance along the path. */
  at: (d: number) => Point;
  /** Strokes the path with the context's current stroke style. */
  stroke: (x: Ctx) => void;
};

/**
 * One path from cubic segments. The same object draws the track and places
 * the moving dots, so nothing can drift off its line.
 */
export function mkPath(segs: readonly Segment[]): Path {
  const P: [number, number, number][] = [];
  let L = 0;
  for (const s of segs) {
    for (let i = P.length ? 1 : 0; i <= 28; i++) {
      const q = cub(s[0], s[1], s[2], s[3], i / 28);
      if (P.length) {
        const z = P[P.length - 1];
        L += Math.hypot(q[0] - z[0], q[1] - z[1]);
      }
      P.push([q[0], q[1], L]);
    }
  }
  return {
    L,
    at(d) {
      d = clamp(d, 0, L);
      let lo = 0;
      let hi = P.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (P[m][2] < d) lo = m;
        else hi = m;
      }
      const A = P[lo];
      const B = P[hi];
      const f = (d - A[2]) / (B[2] - A[2] || 1);
      return [lerp(A[0], B[0], f), lerp(A[1], B[1], f)];
    },
    stroke(x) {
      x.beginPath();
      P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.stroke();
    },
  };
}

/** A dot with a short fading tail, `d` along the path. */
export const comet = (
  x: Ctx,
  P: Path,
  d: number,
  r: number,
  col: string,
  a: number = 1
) => {
  for (let i = 6; i >= 0; i--) {
    const dd = d - i * r * 1.6;
    if (dd < 0) continue;
    const q = P.at(dd);
    x.globalAlpha = a * (i ? (1 - i / 7) * 0.32 : 1);
    dot(x, q[0], q[1], r * (1 - i * 0.08), col);
  }
  x.globalAlpha = 1;
};

/** The small dot where a line meets a card. */
export const port = (x: Ctx, p: Point, col: string, bg: string) => {
  dot(x, p[0], p[1], 5, bg);
  dot(x, p[0], p[1], 2.6, col);
};

/** A rounded card with a soft shadow (`sh` 0 for none; default .1). */
export const card = (
  x: Ctx,
  a: number,
  b: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  sh?: number
) => {
  x.save();
  if (sh !== 0) {
    x.shadowColor = "rgba(10,10,10," + (sh || 0.1) + ")";
    x.shadowBlur = 26;
    x.shadowOffsetY = 10;
  }
  x.fillStyle = fill;
  rr(x, a, b, w, h, r);
  x.fill();
  x.restore();
};

export type DrawFn = (x: Ctx, w: number, h: number, t: number) => void;

export type Stage = {
  /** Seconds of animation time. Setting it repaints under reduced motion. */
  t: number;
  /** Draws one frame at the current time. */
  paint: () => void;
  /** Stops the loop and the observers. */
  destroy: () => void;
};

/**
 * Runs a canvas diagram: sizes the canvas for the device pixel ratio (capped
 * at 2) and redraws on resize, runs the frame loop only while the canvas is
 * on screen, and under reduced motion draws one still frame at `still` and
 * never animates.
 */
export function stage(
  cv: HTMLCanvasElement,
  draw: DrawFn,
  still = 0,
  reduced = prefersReducedMotion()
): Stage {
  const x = cv.getContext("2d");
  let w = 0;
  let h = 0;
  let vis = false;
  let raf = 0;
  let t = reduced ? still : 0;
  let last = 0;

  const paint = () => {
    if (x && w > 0 && h > 0) {
      x.clearRect(0, 0, w, h);
      draw(x, w, h, t);
    }
  };
  const loop = (now: number) => {
    t += Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    paint();
    if (vis) raf = requestAnimationFrame(loop);
  };
  const fit = () => {
    const r = cv.getBoundingClientRect();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    x?.setTransform(d, 0, 0, d, 0, 0);
    paint();
  };

  const resize = new ResizeObserver(fit);
  resize.observe(cv);
  fit();

  let seen: IntersectionObserver | null = null;
  if (!reduced) {
    seen = new IntersectionObserver(
      (entries) => {
        vis = entries[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (vis) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      },
      { rootMargin: "60px" }
    );
    seen.observe(cv);
  }

  return {
    get t() {
      return t;
    },
    set t(v: number) {
      t = v;
      if (reduced) paint();
    },
    paint,
    destroy() {
      vis = false;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen?.disconnect();
    },
  };
}
