import type { ImperativeSection } from "~/hooks/useImperativeSection";
import {
  GOLD,
  GREEN,
  GREEN_ON_DARK,
  INK,
  card,
  clamp,
  dot,
  ease,
  lerp,
  port,
  prefersReducedMotion,
  rr,
  stage,
  type Point,
} from "~/lib/diagram";

export type TradeMode = "fill" | "cancel";

export type CustodyState = {
  /** The segmented control's value. */
  mode: TradeMode;
  /** The diagram switching on its own: the page moves the control to match. */
  onAutoMode: (mode: TradeMode) => void;
};

const DUR: Record<TradeMode, number> = { fill: 11.6, cancel: 8.6 };

/** A point along a polyline, `k` from 0 to 1. */
const poly = (p: Point[], k: number): Point => {
  let L = 0;
  const n: number[] = [];
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    n.push(d);
    L += d;
  }
  let d = clamp(k) * L;
  for (let i = 0; i < n.length; i++) {
    if (d <= n[i] || i === n.length - 1) {
      const f = n[i] ? clamp(d / n[i]) : 0;
      return [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)];
    }
    d -= n[i];
  }
  return p[p.length - 1];
};

const pr = (u: number, s: number, d: number, i: number) =>
  ease(clamp((u - s - i * 0.13) / d));

/**
 * 01 Custody (`#cvTrade`): an order locks in the contract, and only a fill or
 * your cancel moves it. Alternates between the two endings on its own until
 * the visitor picks one.
 */
export function initCustody(
  root: HTMLElement,
  initial: CustodyState
): ImperativeSection<CustodyState> {
  const cv = root.querySelector<HTMLCanvasElement>("#cvTrade");
  const stat = root.querySelector<HTMLElement>("#tradeStat");
  if (!cv || !stat) return { cleanup() {} };

  const RM = prefersReducedMotion();
  let current = initial;
  let mode: TradeMode = initial.mode;
  let auto = true;
  let t0 = 0;
  let msg = "";

  const st = stage(
    cv,
    (x, w, h, t) => {
      let u = t - t0;
      if (u > DUR[mode] || u < 0) {
        t0 = t;
        u = 0;
        if (auto && !RM) {
          mode = mode === "fill" ? "cancel" : "fill";
          current.onAutoMode(mode);
        }
      }
      const fill = mode === "fill";
      const nw = w < 520;
      const cw = w * (nw ? 0.25 : 0.2);
      const ch = h * 0.52;
      const top = h * 0.3;
      const lx = w * (nw ? 0.025 : 0.05);
      const vx = w / 2 - cw / 2;
      const rx = w - lx - cw;
      const pd = cw * 0.17;
      const r = clamp(Math.min(cw, ch) * 0.062, 3.4, 9);
      const slot = (c0: number, c: number, q: number): Point => [
        c0 + pd + ((cw - 2 * pd) * (c + 0.5)) / 3,
        top + ch * 0.13 + (ch * 0.74 * (q + 0.5)) / 4,
      ];
      const yT = top + ch * 0.315;
      const yU = top + ch * 0.685;
      const lk = fill
        ? ease(clamp((u - 2.8) / 0.4)) * (1 - ease(clamp((u - 6.3) / 0.4)))
        : ease(clamp((u - 2.8) / 0.4)) * (1 - ease(clamp((u - 4.4) / 0.4)));
      const m =
        u < 0.9
          ? "You place a sell order"
          : u < 2.9
            ? "Your tokens move into the contract"
            : fill
              ? u < 4.3
                ? "Locked. Only a fill or your cancel can move them"
                : u < 6.5
                  ? "A buyer fills the order"
                  : "Settled together: tokens to the buyer, USDT to you"
              : u < 4.6
                ? "Locked. Only a fill or your cancel can move them"
                : u < 6.3
                  ? "You cancel the order"
                  : "Your tokens are back in your wallet";
      if (m !== msg) {
        msg = m;
        if (stat.lastElementChild) stat.lastElementChild.textContent = m;
        stat.classList.toggle("lock", m.startsWith("Locked"));
      }
      /* Equiteez: outside the path, empty */
      x.setLineDash([5, 6]);
      x.strokeStyle = "#c2c7c5";
      x.lineWidth = 1.5;
      rr(x, vx, h * 0.045, cw, h * 0.15, 16);
      x.stroke();
      x.setLineDash([]);
      /* tracks, one lane per asset, drawn port to port */
      x.strokeStyle = "rgba(10,10,10,.16)";
      x.lineWidth = 1.5;
      x.beginPath();
      for (const y of [yT, yU]) {
        x.moveTo(lx + cw, y);
        x.lineTo(vx, y);
        x.moveTo(vx + cw, y);
        x.lineTo(rx, y);
      }
      x.stroke();
      /* wallets and the contract */
      card(x, lx, top, cw, ch, 20, "#fff");
      card(x, rx, top, cw, ch, 20, "#fff");
      card(x, vx, top, cw, ch, 20, INK, 0.22);
      if (lk > 0.01) {
        x.globalAlpha = lk;
        x.strokeStyle = GREEN_ON_DARK;
        x.lineWidth = 2;
        rr(x, vx - 5, top - 5, cw + 10, ch + 10, 24);
        x.stroke();
        x.globalAlpha = 1;
      }
      for (const [c0, dark] of [
        [lx, 0],
        [vx, 1],
        [rx, 0],
      ]) {
        for (let c = 0; c < 3; c++) {
          for (let q = 0; q < 4; q++) {
            const p = slot(c0, c, q);
            x.strokeStyle = dark
              ? "rgba(255,255,255,.2)"
              : "rgba(10,10,10,.12)";
            x.lineWidth = 1;
            x.beginPath();
            x.arc(p[0], p[1], r, 0, 6.2832);
            x.stroke();
          }
        }
      }
      for (const y of [yT, yU]) {
        port(x, [lx + cw, y], INK, "#fff");
        port(x, [rx, y], INK, "#fff");
        port(x, [vx, y], "#fff", INK);
        port(x, [vx + cw, y], "#fff", INK);
      }
      /* the dots */
      const al = RM ? 1 : clamp(u / 0.5) * clamp((DUR[mode] - u) / 0.6);
      for (let i = 0; i < 6; i++) {
        const c = i % 3;
        const q = i < 3 ? 0 : 1;
        const a = pr(u, 0.9, 1.5, i);
        const A = slot(lx, c, q);
        const V = slot(vx, c, q);
        const B = slot(rx, c, q);
        const A2 = slot(lx, c, q + 2);
        const V2 = slot(vx, c, q + 2);
        const B2 = slot(rx, c, q + 2);
        let tk: Point;
        let us: Point;
        const tin: Point[] = [A, [lx + cw, yT], [vx, yT], V];
        if (fill) {
          const b = pr(u, 4.4, 1.5, i);
          const s = pr(u, 6.6, 1.6, i);
          tk = s > 0 ? poly([V, [vx + cw, yT], [rx, yT], B], s) : poly(tin, a);
          us =
            s > 0
              ? poly([V2, [vx, yU], [lx + cw, yU], A2], s)
              : poly([B2, [rx, yU], [vx + cw, yU], V2], b);
        } else {
          const back = pr(u, 4.6, 1.5, i);
          tk = back > 0 ? poly(tin, 1 - back) : poly(tin, a);
          us = B2;
        }
        x.globalAlpha = al;
        dot(x, tk[0], tk[1], r, GREEN);
        dot(x, us[0], us[1], r, GOLD);
      }
      x.globalAlpha = 1;
      /* the lock */
      {
        const bx = w / 2;
        const by = top;
        const R = clamp(h * 0.042, 13, 18);
        dot(x, bx, by, R + 3, INK);
        dot(x, bx, by, R, lk > 0.5 ? GREEN_ON_DARK : "#fff");
        const k = R * 0.11;
        x.fillStyle = INK;
        rr(x, bx - 4.5 * k, by - 0.5 * k, 9 * k, 6.6 * k, 1.6 * k);
        x.fill();
        x.strokeStyle = INK;
        x.lineWidth = 1.7 * k;
        x.lineCap = "round";
        x.beginPath();
        const up = (1 - lk) * 2.2 * k;
        x.moveTo(bx - 2.7 * k, by - 0.5 * k);
        x.lineTo(bx - 2.7 * k, by - 2.6 * k - up);
        x.arc(bx, by - 2.6 * k - up, 2.7 * k, Math.PI, 0);
        x.lineTo(bx + 2.7 * k, by - (lk > 0.5 ? 0.5 : 2.2) * k - up * 0.4);
        x.stroke();
      }
    },
    9,
    RM
  );

  return {
    update(state) {
      current = state;
      // An echo of the diagram's own switch: nothing to do.
      if (state.mode === mode) return;
      mode = state.mode;
      auto = false;
      t0 = st.t;
      if (RM) {
        t0 = st.t - (mode === "fill" ? 9 : 7.2);
        st.paint();
      }
    },
    cleanup() {
      st.destroy();
    },
  };
}
