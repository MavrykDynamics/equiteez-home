import type { ImperativeInit } from "~/hooks/useImperativeSection";
import { pinProgress } from "~/lib/utils/scroll";

import { money, SCALES, type CalcPoint, type CalcResult } from "./calcMath";
import { CALC_ASSETS } from "../home.data";
import { REDUCED_MOTION_QUERY } from "~/lib/ui/hooks/useMediaQuery";
import { GOLD, GREEN, INK } from "~/consts/colors";

export type CalcScriptState = {
  /** Phones: the tap-through stop (0 to 1), or null to follow the page scroll. */
  phoneStop: number | null;
};

export type ChartState = {
  /** The chart draws in with an intro when this turns true (the dialog opens). */
  intro: boolean;
  /** The chart reading under the pointer, or null when it leaves. */
  onScrub: (index: number | null) => void;
  result: CalcResult;
  years: number;
};

type ChartGeometry = {
  N: number;
  ft: (p: CalcPoint) => number;
  padR: number;
  x: (i: number) => number;
  y: (v: number) => number;
};

/* the running sentence's answers at their longest: the biggest amounts, the
   longest period and income choice; every asset name is tried (see initCalc) */
const LONGEST_ANSWERS = [
  money(SCALES.s.max),
  money(SCALES.m.max),
  "10 years",
  "",
  "reinvesting",
];
const ASSET_NAMES = Object.values(CALC_ASSETS).map((asset) => asset.n);

/** How far the text trails the scroll, as a time constant in milliseconds. */
const FOLLOW_MS = 90;

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const smooth = (input: number) => {
  const t = clamp(input);
  return t * t * (3 - 2 * t);
};

/** Draws the estimate chart into an empty `<svg>` React rendered. */
function drawChart(
  svg: SVGSVGElement,
  R: CalcResult,
  years: number,
  geometry: WeakMap<SVGSVGElement, ChartGeometry>
) {
  if (!svg.clientWidth) return;
  const W = svg.clientWidth;
  const H = svg.clientHeight || 300;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const pts = R.pts;
  const N = pts.length - 1;
  /* narrow charts (phones, upright tablets) drop the end labels: the total
     and the legend sit right next to the chart there */
  const compact = W < 560;
  const padR = compact
    ? 14
    : Math.max(
        `Total ${money(R.total)}`.length,
        `Paid in ${money(R.paid)}`.length
      ) *
        6.9 +
      34;
  const padB = 26;
  const padT = 14;
  const max = Math.max(1, R.total) * 1.04;
  const x = (i: number) => (i / N) * (W - padR);
  const y = (v: number) => padT + (1 - v / max) * (H - padB - padT);
  const line = (f: (p: CalcPoint) => number) =>
    pts
      .map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(f(p)).toFixed(1)}`)
      .join("");
  const area = (f: (p: CalcPoint) => number, g: (p: CalcPoint) => number) =>
    line(f) +
    pts
      .map((_, i) => `L${x(N - i).toFixed(1)} ${y(g(pts[N - i])).toFixed(1)}`)
      .join("") +
    "Z";
  const fp = (p: CalcPoint) => p.paid;
  const fi = (p: CalcPoint) => p.paid + p.inc;
  const ft = (p: CalcPoint) => p.paid + p.inc + p.gr;
  const base = H - padB;
  const step = years > 5 ? 24 : 12;

  let o = "";
  for (let i = 0; i <= N; i += step) {
    const anchor = i === 0 ? "start" : i === N ? "end" : "middle";
    o += `<line x1="${x(i)}" x2="${x(i)}" y1="${padT}" y2="${base}" stroke="#ececec"/><text x="${x(i)}" y="${H - 6}" text-anchor="${anchor}">${i ? `Y${i / 12}` : "Now"}</text>`;
  }
  o += `<path class="kar" d="${line(fp)}L${x(N)} ${base}L0 ${base}Z" fill="${GREEN}" opacity=".1"/>`;
  o += `<path class="kar" d="${area(fi, fp)}" fill="${GOLD}" opacity=".3"/>`;
  if (R.gr > 1) {
    o += `<path class="kar" d="${area(ft, fi)}" fill="#8fbcae" opacity=".28"/><path class="gl" d="${line(ft)}" fill="none" stroke="#3f796a" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  }
  o += `<path class="ln" pathLength="1" d="${line(fi)}" fill="none" stroke="#c99700" stroke-width="2"/><path class="ln" pathLength="1" d="${line(fp)}" fill="none" stroke="${GREEN}" stroke-width="2"/><line x1="0" x2="${x(N)}" y1="${base}" y2="${base}" stroke="${GREEN}" stroke-dasharray="3 5"/>`;
  const label = (v: number, t: string, bg: string, fg: string) =>
    `<g class="lb2" transform="translate(${x(N) + 10} ${v})"><rect y="-13" width="${t.length * 6.9 + 20}" height="26" rx="13" fill="${bg}"/><text x="10" y="4" style="fill:${fg};font-weight:600">${t}</text></g>`;
  const yT = y(R.total);
  let yP = y(R.paid);
  if (yP - yT < 30) yP = yT + 30;
  if (!compact) {
    o +=
      label(yT, `Total ${money(R.total)}`, INK, "#fff") +
      label(yP, `Paid in ${money(R.paid)}`, GREEN, "#fff");
  }
  o += `<g class="mk" opacity="0"><line class="mkl" y1="${padT}" y2="${base}" stroke="${INK}"/><circle class="mkc" r="5" fill="${INK}" stroke="#fff" stroke-width="2"/></g>`;
  svg.innerHTML = o;
  geometry.set(svg, { N, ft, padR, x, y });
}

/**
 * The calculator section (`#home-calc`): one question per screen as the page
 * scrolls, then the answer; "Skip to the result" jumps there. Everything
 * follows the scroll position, smoothed. On phones the questions are
 * tap-through (Back, Skip, Next) and the stop comes from React. Ported from
 * the design's page script. The smoothing loop runs only while the section
 * is on screen and still moving; questions and the answer that are faded
 * out are `inert`, so keyboards and screen readers skip them.
 */
export const initCalc: ImperativeInit<CalcScriptState> = (root, initial) => {
  const qs = Array.from(root.querySelectorAll<HTMLElement>(".q"));
  const phs = Array.from(root.querySelectorAll<HTMLElement>(".said .ph"));
  const prog = root.querySelector<HTMLElement>("#prog");
  const res = root.querySelector<HTMLElement>(".res");
  const said = root.querySelector<HTMLElement>("#said");
  const skip = root.querySelector<HTMLButtonElement>("#skip");
  if (!prog || !res || !said || !skip || !res.parentElement) {
    return { cleanup: () => undefined };
  }
  const dots = Array.from(prog.children) as HTMLElement[];
  const qsBox = res.parentElement;
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);

  let phoneStop = initial.phoneStop;
  let target = 0;
  let p = 0;
  let jump = true;
  let wasFin = false;
  let frame = 0;
  let last = 0;
  /* until the observer first reports, so the first frame always draws */
  let visible = true;
  /* sizes read once per change, not every frame: the question box (fonts, longer amounts and the settled answer on phones resize it) and the sentence's font size */
  let T = 0;
  let s0 = 1;

  /* The sentence wraps to more or fewer lines as answers change (an asset
     with a longer name, a bigger amount), and the questions under it would
     move. It keeps the height of its longest version instead, measured on a
     hidden copy carrying the longest answers. */
  const holdSentence = () => {
    const probe = said.cloneNode(true) as HTMLElement;
    probe.removeAttribute("id");
    probe.setAttribute("aria-hidden", "true");
    probe.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    const answers = probe.querySelectorAll<HTMLElement>(".v");
    answers.forEach((v, i) => {
      if (LONGEST_ANSWERS[i]) v.textContent = LONGEST_ANSWERS[i];
    });
    Object.assign(probe.style, {
      position: "absolute",
      visibility: "hidden",
      left: "0",
      top: "0",
      width: `${said.offsetWidth}px`,
      minHeight: "0",
      transform: "none",
    });
    said.insertAdjacentElement("afterend", probe);
    let tallest = 0;
    for (const name of ASSET_NAMES) {
      if (answers[3]) answers[3].textContent = name;
      tallest = Math.max(tallest, probe.offsetHeight);
    }
    said.style.minHeight = `${tallest}px`;
    probe.remove();
  };

  const measure = () => {
    holdSentence();
    T = qsBox.clientHeight * 0.62;
    s0 = Math.max(0.5, 15 / parseFloat(getComputedStyle(said).fontSize));
  };
  const setInert = (el: HTMLElement, inert: boolean) => {
    if (el.inert !== inert) el.inert = inert;
  };

  const kick = () => {
    if (visible && !frame) frame = requestAnimationFrame(tick);
  };

  const read = () => {
    if (phoneStop != null) {
      target = phoneStop;
    } else {
      target = pinProgress(root);
    }
    kick();
  };

  const tick = (now: number) => {
    frame = 0;
    /* follows the scroll with a short lag that is the same on every screen
       refresh rate; the last step snaps to the target, then the loop rests
       until the next scroll */
    const dt = Math.min(50, last ? now - last : 16.7);
    last = now;
    p =
      reduced.matches || jump || Math.abs(target - p) < 5e-5
        ? target
        : p + (target - p) * (1 - Math.exp(-dt / FOLLOW_MS));
    jump = false;
    const f = p * 4;
    /* like scrolling a page: each line comes up from below, holds, then leaves through the top as the next one arrives */
    qs.forEach((q, i) => {
      const d = f - i;
      /* a line rests for a short stretch around its stop, starts to leave
         almost as soon as the scroll moves, and the next one has arrived
         just before its own stop; the two fade across each other so the
         box is never empty between them */
      const a = i === 0 ? 1 : clamp((d + 0.86) / 0.78);
      const b = clamp((d - 0.1) / 0.6);
      const o = (i === 0 ? 1 : smooth(a / 0.9)) * (1 - smooth(b));
      const y = (1 - smooth(a)) * T - smooth(b) * T * 0.8;
      q.style.opacity = String(o);
      q.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      q.classList.toggle("on", o > 0.6);
      setInert(q, o <= 0.6);
    });
    const fin = f >= 3.95;
    const ra = clamp((f - 3.14) / 0.78);
    res.style.opacity = String(smooth(ra / 0.9));
    res.style.transform = `translate3d(0,${((1 - smooth(ra)) * T).toFixed(1)}px,0)`;
    const grow = smooth(ra);
    said.style.transform = `scale(${(s0 + (1 - s0) * grow).toFixed(4)})`;
    phs.forEach((ph, i) => {
      const o = Math.max(grow, smooth((f - i - 0.62) / 0.3));
      ph.style.opacity = String(o);
      /* an answer is editable once it shows (its word opens its control) */
      setInert(ph, o < 0.5);
    });
    dots.forEach((dot, i) => dot.classList.toggle("on", f >= i - 0.3));
    setInert(res, !fin);
    if (fin !== wasFin) {
      wasFin = fin;
      root.classList.toggle("fin", fin);
      setInert(skip, fin);
    }
    if (p !== target) kick();
    else last = 0;
  };

  const onResize = () => {
    measure();
    read();
  };

  const sized = new ResizeObserver(() => {
    measure();
    kick();
  });

  /* off screen the loop sleeps; it would have caught up with the scroll there, so it starts from the target */
  const seen = new IntersectionObserver(
    (entries) => {
      const isIn = entries[entries.length - 1].isIntersecting;
      if (isIn && !visible) {
        jump = true;
        measure();
      }
      visible = isIn;
      if (visible) read();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    { rootMargin: "60px" }
  );

  /* skip jumps straight to the answer, without passing through the questions */
  const onSkip = () => {
    jump = true;
    window.scrollTo({
      top: root.offsetTop + root.offsetHeight - window.innerHeight,
      behavior: "instant",
    });
    read();
    p = target;
  };

  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", onResize);
  skip.addEventListener("click", onSkip);
  measure();
  read();
  seen.observe(root);
  sized.observe(qsBox);

  return {
    update(next) {
      phoneStop = next.phoneStop;
      read();
    },
    cleanup() {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", onResize);
      skip.removeEventListener("click", onSkip);
      root.classList.remove("fin");
      [...qs, ...phs, res, skip].forEach((el) => setInert(el, false));
    },
  };
};

/**
 * One estimate chart (`svg[data-chart]` inside `root`): draws it, redraws on
 * resize and new inputs, and lets the pointer read it: a hairline and a dot
 * on the chart, and the headline shows the reading. Used for the section's
 * chart and the full calculator's, which draws in when the dialog opens.
 */
export const initChart: ImperativeInit<ChartState> = (root, initial) => {
  const svg = root.querySelector<SVGSVGElement>("svg[data-chart]");
  if (!svg) return { cleanup: () => undefined };
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  const geometry = new WeakMap<SVGSVGElement, ChartGeometry>();
  let state = initial;
  let introTimer = 0;

  const draw = () => drawChart(svg, state.result, state.years, geometry);

  const onMove = (event: PointerEvent) => {
    const g = geometry.get(svg);
    if (!g) return;
    const r = svg.getBoundingClientRect();
    const i = Math.max(
      0,
      Math.min(
        g.N,
        Math.round(((event.clientX - r.left) / (r.width - g.padR)) * g.N)
      )
    );
    const point = state.result.pts[i];
    if (!point) return;
    svg.querySelector(".mk")?.setAttribute("opacity", "1");
    const hairline = svg.querySelector(".mkl");
    hairline?.setAttribute("x1", String(g.x(i)));
    hairline?.setAttribute("x2", String(g.x(i)));
    const dot = svg.querySelector(".mkc");
    dot?.setAttribute("cx", String(g.x(i)));
    dot?.setAttribute("cy", String(g.y(g.ft(point))));
    state.onScrub(i);
  };
  const onLeave = () => {
    svg.querySelector(".mk")?.setAttribute("opacity", "0");
    state.onScrub(null);
  };

  const intro = () => {
    if (reduced.matches) {
      draw();
      return;
    }
    svg.classList.add("intro");
    requestAnimationFrame(draw);
    window.clearTimeout(introTimer);
    introTimer = window.setTimeout(() => svg.classList.remove("intro"), 2000);
  };

  svg.addEventListener("pointermove", onMove);
  svg.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", draw);
  draw();

  return {
    update(next) {
      const opened = next.intro && !state.intro;
      const redraw = next.result !== state.result || next.years !== state.years;
      state = next;
      if (opened) intro();
      else if (redraw) draw();
    },
    cleanup() {
      window.clearTimeout(introTimer);
      svg.removeEventListener("pointermove", onMove);
      svg.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", draw);
    },
  };
};
