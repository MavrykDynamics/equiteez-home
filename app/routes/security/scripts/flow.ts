import type { ImperativeSection } from "~/hooks/useImperativeSection";
import {
  GOLD,
  GREEN,
  INK,
  card,
  clamp,
  comet,
  dot,
  hcv,
  mkPath,
  port,
  prefersReducedMotion,
  rr,
  seg,
  stage,
  type Path,
} from "~/lib/diagram";

const XW = [0.09, 0.3, 0.52, 0.73, 0.915];
const XN = [0.115, 0.315, 0.52, 0.72, 0.9];

type Geometry = {
  nw: boolean;
  X: number[];
  yc: number;
  fx: number;
  ft: number;
  fb: number;
  half: number;
  mr: number;
  ts: number;
  ww: number;
  wh: number;
  ly: (k: number) => number;
  cy: number;
  chh: number;
  main: Path;
  cost: Path;
  lanes: Path[];
  dM: number;
  v: number;
};

/** A drop of income: distance, wallet lane, whether it pays running costs, speed. */
type Drop = [d: number, lane: number, isCost: boolean, speed: number];

const geo = (w: number, h: number): Geometry => {
  const nw = w < 520;
  const X = (nw ? XN : XW).map((v) => v * w);
  const yc = h * 0.57;
  const fx = w * (nw ? 0.085 : 0.075);
  const ft = h * 0.28;
  const fb = h * 0.86;
  const half = nw ? 25 : clamp(w * 0.11, 64, 132) / 2;
  const mr = clamp(h * 0.034, 9, 15);
  const ts = clamp(h * 0.052, 12, 22);
  const ww = clamp(w * 0.066, 34, 74);
  const wh = clamp(h * 0.07, 18, 30);
  const ly = (k: number) => yc + (k - 2) * h * 0.105;
  const cy = h * 0.88;
  const chh = nw ? 22 : 26;
  const main = mkPath([seg([X[0] + half + 7, yc], [X[2] + fx, yc])]);
  const cost = mkPath([seg([X[1], yc], [X[1], cy - chh / 2])]);
  const lanes = [0, 1, 2, 3, 4].map((k) =>
    mkPath([
      hcv([X[2] + fx, yc], [X[3], ly(k)]),
      seg([X[3], ly(k)], [X[4] - ww / 2, ly(k)]),
    ])
  );
  return {
    nw,
    X,
    yc,
    fx,
    ft,
    fb,
    half,
    mr,
    ts,
    ww,
    wh,
    ly,
    cy,
    chh,
    main,
    cost,
    lanes,
    dM: X[1] - (X[0] + half + 7),
    v: w * 0.15,
  };
};

/**
 * 04 Legal structure, take A (`#cvFlow`): income leaves the asset, running
 * costs branch off at the manager, the rest passes the ring-fenced entity
 * and fans out to tokens and wallets.
 */
export function initFlow(root: HTMLElement): ImperativeSection<undefined> {
  const cv = root.querySelector<HTMLCanvasElement>("#cvFlow");
  if (!cv) return { cleanup() {} };

  const RM = prefersReducedMotion();
  const parts: Drop[] = [];
  const hit = [0, 0, 0, 0, 0];
  let pt = 0;
  let acc = 0;
  let cpulse = 0;
  let G: Geometry | null = null;
  let gw = 0;
  let gh = 0;
  const spawn = (d?: number) =>
    parts.push([
      d || 0,
      Math.floor(Math.random() * 5),
      Math.random() < 0.2,
      0.92 + Math.random() * 0.16,
    ]);

  const st = stage(
    cv,
    (x, w, h, t) => {
      const dt = clamp(t - pt, 0, 0.05);
      pt = t;
      if (w !== gw || h !== gh || !G) {
        gw = w;
        gh = h;
        G = geo(w, h);
        parts.length = 0;
        if (RM)
          for (let i = 0; i < 34; i++)
            spawn(Math.random() * (G.main.L + G.lanes[0].L));
      }
      const {
        X,
        yc,
        fx,
        ft,
        fb,
        mr,
        ts,
        ww,
        wh,
        ly,
        cy,
        chh,
        main,
        cost,
        lanes,
        dM,
        v,
        nw,
        half,
      } = G;
      /* the fence */
      x.fillStyle = "#e8f1ee";
      rr(x, X[2] - fx, ft, fx * 2, fb - ft, 22);
      x.fill();
      x.strokeStyle = GREEN;
      x.lineWidth = 1.5;
      x.setLineDash([6, 6]);
      x.lineDashOffset = -t * 9;
      rr(x, X[2] - fx, ft, fx * 2, fb - ft, 22);
      x.stroke();
      x.setLineDash([]);
      x.lineDashOffset = 0;
      /* tracks */
      x.strokeStyle = "rgba(10,10,10,.16)";
      x.lineWidth = 1.5;
      x.lineJoin = "round";
      main.stroke(x);
      lanes.forEach((p) => p.stroke(x));
      x.setLineDash([3, 5]);
      cost.stroke(x);
      x.setLineDash([]);
      /* income */
      if (!RM) {
        const m = (t % 5) / 5;
        acc += dt * (m < 0.55 ? 13 : 4);
        while (acc >= 1) {
          acc -= 1;
          spawn();
        }
      }
      const R = clamp(h * 0.0105, 2.8, 4.4);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (!RM) p[0] += dt * v * p[3];
        const d = p[0];
        if (p[2] && d > dM) {
          const dc = d - dM;
          if (dc >= cost.L) {
            if (!RM) {
              cpulse = 1;
              parts.splice(i, 1);
            }
            continue;
          }
          comet(x, cost, dc, R * 0.9, GOLD, 1 - (dc / cost.L) * 0.5);
          continue;
        }
        if (d <= main.L) {
          comet(x, main, d, R, GOLD, clamp(d / 14));
          continue;
        }
        const P = lanes[p[1]];
        const dl = d - main.L;
        if (dl >= P.L) {
          if (!RM) {
            hit[p[1]] = 1;
            parts.splice(i, 1);
          }
          continue;
        }
        comet(x, P, dl, R, GOLD);
      }
      /* nodes sit on top of the tracks, so the income passes through them */
      port(x, [X[0] + half + 7, yc], INK, "#f6f6f6");
      x.save();
      x.shadowColor = "rgba(10,10,10,.12)";
      x.shadowBlur = 16;
      x.shadowOffsetY = 6;
      dot(x, X[1], yc, mr, "#fff");
      x.restore();
      x.strokeStyle = INK;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(X[1], yc, mr, 0, 6.2832);
      x.stroke();
      dot(x, X[1], yc, mr * 0.3, INK);
      cpulse = Math.max(0, cpulse - dt * 2.5);
      {
        const cwid = nw ? 92 : 124;
        card(
          x,
          X[1] - cwid / 2,
          cy - chh / 2,
          cwid,
          chh,
          chh / 2,
          "#fff",
          0.08
        );
        if (cpulse > 0.02) {
          x.globalAlpha = cpulse * 0.5;
          x.strokeStyle = GOLD;
          x.lineWidth = 2;
          rr(x, X[1] - cwid / 2, cy - chh / 2, cwid, chh, chh / 2);
          x.stroke();
          x.globalAlpha = 1;
        }
      }
      {
        const cw = fx * 1.28;
        const c2 = h * 0.21;
        card(x, X[2] - cw / 2, yc - c2 / 2, cw, c2, 12, "#fff", 0.12);
        x.fillStyle = "rgba(10,10,10,.16)";
        for (let i = 0; i < 3; i++) {
          rr(
            x,
            X[2] - cw * 0.33,
            yc - c2 * 0.29 + i * c2 * 0.17,
            cw * (i === 2 ? 0.34 : 0.66),
            2.5,
            1.2
          );
          x.fill();
        }
        dot(
          x,
          X[2] + cw * 0.25,
          yc + c2 * 0.27,
          Math.max(3.5, c2 * 0.085),
          GREEN
        );
        port(x, [X[2] - fx, yc], GREEN, "#e8f1ee");
        port(x, [X[2] + fx, yc], GREEN, "#e8f1ee");
      }
      for (let k = 0; k < 5; k++) {
        const y = ly(k);
        const me = k === 2;
        x.fillStyle = GREEN;
        rr(x, X[3] - ts / 2, y - ts / 2, ts, ts, ts * 0.3);
        x.fill();
        dot(x, X[3], y, ts * 0.14, "rgba(255,255,255,.55)");
        hit[k] = Math.max(0, hit[k] - dt * 1.8);
        card(
          x,
          X[4] - ww / 2,
          y - wh / 2,
          ww,
          wh,
          wh * 0.38,
          me ? INK : "#fff",
          me ? 0.24 : 0.08
        );
        if (me) {
          x.strokeStyle = GREEN;
          x.lineWidth = 2;
          rr(
            x,
            X[4] - ww / 2 - 4,
            y - wh / 2 - 4,
            ww + 8,
            wh + 8,
            wh * 0.38 + 4
          );
          x.stroke();
        }
        if (hit[k] > 0.02) {
          x.globalAlpha = hit[k] * 0.6;
          x.strokeStyle = GOLD;
          x.lineWidth = 2;
          const g = (1 - hit[k]) * 7 + 3;
          rr(
            x,
            X[4] - ww / 2 - g,
            y - wh / 2 - g,
            ww + g * 2,
            wh + g * 2,
            wh * 0.38 + g
          );
          x.stroke();
          x.globalAlpha = 1;
        }
        dot(
          x,
          X[4] - ww / 2 + wh * 0.5,
          y,
          wh * 0.18,
          hit[k] > 0.08 || RM
            ? GOLD
            : me
              ? "rgba(255,255,255,.32)"
              : "rgba(10,10,10,.16)"
        );
        x.fillStyle = me ? "rgba(255,255,255,.3)" : "rgba(10,10,10,.12)";
        rr(x, X[4] - ww / 2 + wh * 0.92, y - 1.5, ww - wh * 1.4, 3, 1.5);
        x.fill();
      }
    },
    2,
    RM
  );

  return {
    cleanup() {
      st.destroy();
    },
  };
}
