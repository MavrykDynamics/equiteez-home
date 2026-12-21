import type { ImperativeSection } from "~/hooks/useImperativeSection";
import {
  GOLD,
  GREEN,
  GREEN_ON_DARK,
  INK,
  card,
  clamp,
  comet,
  hcv,
  mkPath,
  port,
  prefersReducedMotion,
  seg,
  stage,
  type Path,
} from "~/lib/diagram";

const YS = [0.2, 0.42, 0.64];

type Geometry = {
  sw: number;
  sh: number;
  vw: number;
  vh: number;
  dw: number;
  sx: number;
  vx: number;
  dx: number;
  ym: number;
  ins: Path[];
  out: Path;
  ret: Path;
};

const geo = (w: number, h: number): Geometry => {
  const nw = w < 520;
  const sw = clamp(w * (nw ? 0.24 : 0.2), 78, 150);
  const sh = h * 0.155;
  const vw = clamp(w * (nw ? 0.3 : 0.27), 96, 190);
  const vh = h * 0.24;
  const dw = clamp(w * (nw ? 0.25 : 0.22), 84, 160);
  const sx = w * 0.15;
  // phones: shifted left so the wallet box has the same margin as the coins
  // (its labels follow in security.css, .ddep .lb.dvr and .dwl)
  const vx = w * (nw ? 0.5 : 0.52);
  const dx = w * (nw ? 0.845 : 0.86);
  const ym = h * 0.42;
  return {
    sw,
    sh,
    vw,
    vh,
    dw,
    sx,
    vx,
    dx,
    ym,
    ins: YS.map((y) => mkPath([hcv([sx + sw / 2, h * y], [vx - vw / 2, ym])])),
    out: mkPath([seg([vx + vw / 2, ym], [dx - dw / 2, ym])]),
    ret: mkPath([
      [
        [vx, ym + vh / 2],
        [vx, h * 0.8],
        [sx + sw * 0.2, h * 0.86],
        [sx, h * 0.64 + sh / 2 + 9],
      ],
    ]),
  };
};

/**
 * Deposits (`#cvDep`): three ways in, one verifier contract, one wallet, and
 * a dashed route back for anything that cannot complete.
 */
export function initDeposits(root: HTMLElement): ImperativeSection<undefined> {
  const cv = root.querySelector<HTMLCanvasElement>("#cvDep");
  if (!cv) return { cleanup() {} };

  let G: Geometry | null = null;
  let gw = 0;
  let gh = 0;

  const st = stage(
    cv,
    (x, w, h, t) => {
      if (w !== gw || h !== gh || !G) {
        gw = w;
        gh = h;
        G = geo(w, h);
      }
      const { sw, sh, vw, vh, dw, sx, vx, dx, ym, ins, out, ret } = G;
      x.strokeStyle = "rgba(10,10,10,.16)";
      x.lineWidth = 1.5;
      ins.forEach((p) => p.stroke(x));
      out.stroke(x);
      x.strokeStyle = "rgba(10,10,10,.34)";
      x.lineWidth = 1.3;
      x.setLineDash([3, 5]);
      ret.stroke(x);
      x.setLineDash([]);
      {
        const e = ret.at(ret.L);
        const b = ret.at(ret.L - 9);
        const a = Math.atan2(e[1] - b[1], e[0] - b[0]);
        x.fillStyle = "rgba(10,10,10,.5)";
        x.beginPath();
        x.moveTo(e[0], e[1]);
        x.lineTo(e[0] - 9 * Math.cos(a - 0.42), e[1] - 9 * Math.sin(a - 0.42));
        x.lineTo(e[0] - 9 * Math.cos(a + 0.42), e[1] - 9 * Math.sin(a + 0.42));
        x.closePath();
        x.fill();
      }
      const R = clamp(h * 0.012, 3, 4.4);
      ins.forEach((p, i) => {
        const k = (t * 0.36 + i * 0.37) % 1.25;
        if (k < 1)
          comet(
            x,
            p,
            k * p.L,
            R,
            GOLD,
            Math.min(1, Math.sin(k * 3.1416) * 2.2)
          );
      });
      {
        const k = (t * 0.72) % 1.25;
        if (k < 1)
          comet(
            x,
            out,
            k * out.L,
            R,
            GREEN_ON_DARK,
            Math.min(1, Math.sin(k * 3.1416) * 2.2)
          );
      }
      YS.forEach((y) => {
        card(x, sx - sw / 2, h * y - sh / 2, sw, sh, 14, "#fff", 0.08);
        port(x, [sx + sw / 2, h * y], INK, "#fff");
      });
      card(x, vx - vw / 2, ym - vh / 2, vw, vh, 18, INK, 0.24);
      card(x, dx - dw / 2, ym - vh / 2, dw, vh, 18, GREEN, 0.2);
      port(x, [vx - vw / 2, ym], "#fff", INK);
      port(x, [vx + vw / 2, ym], "#fff", INK);
      port(x, [dx - dw / 2, ym], "#fff", GREEN);
      port(x, [vx, ym + vh / 2], "#fff", INK);
    },
    1.4,
    prefersReducedMotion()
  );

  return {
    cleanup() {
      st.destroy();
    },
  };
}
