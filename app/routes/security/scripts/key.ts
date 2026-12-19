import type { ImperativeSection } from "~/hooks/useImperativeSection";
import {
  GREEN_ON_DARK,
  INK,
  clamp,
  comet,
  dot,
  ease,
  mkPath,
  port,
  prefersReducedMotion,
  stage,
  type Ctx,
  type Point,
} from "~/lib/diagram";

export type KeyState = {
  /** Which take shows: "a" the auto-playing story, "b" the share switches. */
  opt: "a" | "b";
  /** Take B: whether "Your share" is switched on. */
  shareA: boolean;
  /** Take B: whether "Dynamic's share" is switched on. */
  shareB: boolean;
  /** Take A: the story moved to step `k` (0 to 2). */
  onStep: (k: number) => void;
};

const TT = 11.5;
const AT = [0.2, 2.5, 5.7];
const N = 13;

type Disc = [a: number, b: number, ph: number, even: boolean, rnd: number];

/**
 * 02 Your key (`#cvKey`): two discs of dots are the two key shares, holding
 * opposite halves of a pattern. Each feeds half of a signature ring; the
 * dashed key outline never fills.
 */
export function initKey(
  root: HTMLElement,
  initial: KeyState
): ImperativeSection<KeyState> {
  const cv = root.querySelector<HTMLCanvasElement>("#cvKey");
  const statEl = root.querySelector<HTMLElement>("#keyStat");
  if (!cv || !statEl) return { cleanup() {} };

  const RM = prefersReducedMotion();
  let current = initial;
  const D: Disc[] = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const a = (i - (N - 1) / 2) / ((N - 1) / 2);
      const b = (j - (N - 1) / 2) / ((N - 1) / 2);
      if (a * a + b * b <= 1.01) {
        D.push([
          a,
          b,
          Math.random() * 6.283,
          Math.random() < 0.5,
          Math.random(),
        ]);
      }
    }
  }
  let la = 0;
  let lb = 0;
  let pt = 0;
  let step = -1;
  let off = 0;
  let pop = 0;
  let txt = "";
  const parts: [side: number, k: number, speed: number][] = [];

  /* a share: a disc of dots that reads as noise on its own; the two discs hold opposite halves of the pattern */
  const disc = (
    x: Ctx,
    cx: number,
    cy: number,
    R: number,
    t: number,
    side: number,
    col: string,
    appear: number,
    act: number
  ): Point => {
    const th = 0.42 * Math.sin(t * 0.33 + (side ? 1.9 : 0));
    const sq = Math.cos(th);
    const sk = Math.sin(th);
    x.strokeStyle = "rgba(255,255,255,.2)";
    x.lineWidth = 1;
    x.beginPath();
    x.ellipse(cx, cy, R * 1.24 * sq, R * 1.24, 0, 0, 6.2832);
    x.stroke();
    const wv = (t * 0.7) % 1.5;
    for (const [a, b, ph, even, rnd] of D) {
      if (rnd > appear) continue;
      const on = even !== !!side;
      const s = 0.5 + 0.5 * Math.sin(t * 0.9 + ph);
      const dep = 1 + 0.16 * sk * a;
      let al = on ? 0.62 + 0.38 * s : 0.13 + 0.08 * s;
      let rr2 = R * 0.036 * (1 + 0.34 * sk * a) * (on ? 1.12 : 0.86);
      if (act > 0.01) {
        const d = Math.abs(Math.hypot(a, b) - wv);
        if (d < 0.22) {
          const f = (1 - d / 0.22) * Math.min(1, act * 2.5);
          al = Math.min(1, al + f * 0.8);
          rr2 *= 1 + 0.3 * f;
        }
      }
      x.globalAlpha = al;
      dot(x, cx + a * R * sq, cy + b * R * dep, rr2, col);
    }
    x.globalAlpha = 1;
    const ph2 = side ? Math.PI - 0.7 : 0.7;
    return [cx + R * 1.24 * sq * Math.cos(ph2), cy + R * 1.24 * Math.sin(ph2)];
  };

  const st = stage(
    cv,
    (x, w, h, t) => {
      const dt = clamp(t - pt, 0, 0.05);
      pt = t;
      const B = current.opt === "b";
      let appear = 1;
      let sa = 0;
      let sb = 0;
      let msg: string;
      if (B) {
        sa = current.shareA ? 1 : 0;
        sb = current.shareB ? 1 : 0;
        const k = RM ? 1 : Math.min(1, dt * 2.4);
        la += (sa - la) * k;
        lb += (sb - lb) * k;
        msg =
          sa && sb
            ? Math.min(la, lb) > 0.97
              ? "Signed. The key was never whole."
              : "Signing"
            : sa || sb
              ? "One share alone moves nothing"
              : "Waiting to sign";
      } else {
        const u = (t + off) % TT;
        const fade = clamp((TT - u) / 0.7);
        appear = Math.min(clamp(u / 1.9), fade);
        la = lb = ease(clamp((u - 5.7) / 2.7)) * fade;
        sa = sb = u > 5.7 && u < 8.5 ? 1 : 0;
        const k = u < 2.5 ? 0 : u < 5.7 ? 1 : 2;
        if (k !== step) {
          step = k;
          current.onStep(k);
        }
        msg =
          la > 0.97
            ? "Signed. The shares never met."
            : k === 2
              ? "Signing"
              : k === 1
                ? "Waiting to sign"
                : "Two shares, made apart";
      }
      if (msg !== txt) {
        txt = msg;
        statEl.textContent = msg;
        statEl.classList.toggle("ok", msg.startsWith("Signed"));
      }
      const nw = w < 520;
      const R = Math.min(w * (nw ? 0.12 : 0.085), h * 0.2);
      const lxc = w * (nw ? 0.2 : 0.19);
      const rxc = w - lxc;
      const cyc = h * (nw ? 0.45 : 0.49);
      const qx = w / 2;
      const qy = h * (nw ? 0.63 : 0.68);
      const qr = clamp(h * 0.075, 18, 34);
      /* the whole key: one clean outline, dashed, never filled */
      {
        const s = clamp(h * 0.085, 20, 44);
        const rb = s * 0.66;
        const hs = s * 0.15;
        const al = Math.asin(hs / rb);
        const kx = qx - s * 1.35;
        const ky = h * (nw ? 0.27 : 0.3);
        const ex = kx + s * 3.25;
        const tw = s * 0.24;
        x.save();
        x.globalAlpha = 0.42;
        x.strokeStyle = "#fff";
        x.lineWidth = 1.4;
        x.setLineDash([4, 5]);
        x.lineDashOffset = -t * 6;
        x.lineJoin = "round";
        x.beginPath();
        x.arc(kx, ky, rb, al, 6.2832 - al);
        x.lineTo(ex - hs, ky - hs);
        x.arc(ex - hs, ky, hs, -Math.PI / 2, Math.PI / 2);
        for (const [tx, th] of [
          [ex - s * 0.55, s * 0.42],
          [ex - s * 1.05, s * 0.58],
        ]) {
          x.lineTo(tx + tw, ky + hs);
          x.lineTo(tx + tw, ky + hs + th);
          x.lineTo(tx, ky + hs + th);
          x.lineTo(tx, ky + hs);
        }
        x.closePath();
        x.stroke();
        x.beginPath();
        x.arc(kx - rb * 0.18, ky, rb * 0.3, 0, 6.2832);
        x.stroke();
        x.restore();
      }
      const PL = disc(
        x,
        lxc,
        cyc,
        R,
        t,
        0,
        GREEN_ON_DARK,
        appear,
        sa ? Math.max(la, 0.4) : 0
      );
      const PR = disc(
        x,
        rxc,
        cyc,
        R,
        t,
        1,
        "#fff",
        appear,
        sb ? Math.max(lb, 0.4) : 0
      );
      /* each share feeds the signature through its own line, port to port */
      const A: Point = [qx - qr - 7, qy];
      const Bp: Point = [qx + qr + 7, qy];
      const pL = mkPath([
        [
          PL,
          [PL[0] + (A[0] - PL[0]) * 0.25, qy],
          [A[0] - (A[0] - PL[0]) * 0.4, qy],
          A,
        ],
      ]);
      const pR = mkPath([
        [
          PR,
          [PR[0] + (Bp[0] - PR[0]) * 0.25, qy],
          [Bp[0] - (Bp[0] - PR[0]) * 0.4, qy],
          Bp,
        ],
      ]);
      x.strokeStyle = "rgba(255,255,255,.2)";
      x.lineWidth = 1.2;
      pL.stroke(x);
      pR.stroke(x);
      if (la > 0.005) {
        x.strokeStyle = GREEN_ON_DARK;
        x.globalAlpha = 0.75 * Math.min(1, la * 3);
        x.lineWidth = 1.6;
        pL.stroke(x);
        x.globalAlpha = 1;
      }
      if (lb > 0.005) {
        x.strokeStyle = "#fff";
        x.globalAlpha = 0.75 * Math.min(1, lb * 3);
        x.lineWidth = 1.6;
        pR.stroke(x);
        x.globalAlpha = 1;
      }
      if (!RM) {
        if (sa && la < 0.97 && Math.random() < dt * 9)
          parts.push([0, 0, 0.5 + Math.random() * 0.2]);
        if (sb && lb < 0.97 && Math.random() < dt * 9)
          parts.push([1, 0, 0.5 + Math.random() * 0.2]);
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p[1] += dt * p[2];
          if (p[1] >= 1) {
            parts.splice(i, 1);
            continue;
          }
          const P = p[0] ? pR : pL;
          comet(
            x,
            P,
            p[1] * P.L,
            2.6,
            p[0] ? "#fff" : GREEN_ON_DARK,
            Math.min(1, Math.sin(p[1] * 3.1416) * 1.6)
          );
        }
      }
      port(x, PL, GREEN_ON_DARK, INK);
      port(x, PR, "#fff", INK);
      port(x, A, la > 0.5 ? GREEN_ON_DARK : "rgba(255,255,255,.5)", INK);
      port(x, Bp, lb > 0.5 ? "#fff" : "rgba(255,255,255,.5)", INK);
      /* the signature: two halves that close into one ring */
      x.lineWidth = 4;
      x.lineCap = "round";
      x.strokeStyle = "rgba(255,255,255,.14)";
      x.beginPath();
      x.arc(qx, qy, qr, 0, 6.2832);
      x.stroke();
      if (la > 0.005) {
        x.strokeStyle = GREEN_ON_DARK;
        x.beginPath();
        x.arc(qx, qy, qr, Math.PI, Math.PI + Math.PI * la * 0.5);
        x.stroke();
        x.beginPath();
        x.arc(qx, qy, qr, Math.PI, Math.PI - Math.PI * la * 0.5, true);
        x.stroke();
      }
      if (lb > 0.005) {
        x.strokeStyle = "#fff";
        x.beginPath();
        x.arc(qx, qy, qr, 0, Math.PI * lb * 0.5);
        x.stroke();
        x.beginPath();
        x.arc(qx, qy, qr, 0, -Math.PI * lb * 0.5, true);
        x.stroke();
      }
      x.lineCap = "butt";
      const done = Math.min(la, lb) > 0.97 ? 1 : 0;
      pop = RM ? done : pop + (done - pop) * Math.min(1, dt * 7);
      if (pop > 0.02) {
        x.globalAlpha = pop;
        dot(x, qx, qy, qr * (0.5 + 0.28 * pop), GREEN_ON_DARK);
        x.strokeStyle = INK;
        x.lineWidth = 2.6;
        x.lineJoin = "round";
        x.lineCap = "round";
        const c = qr * 0.3;
        x.beginPath();
        x.moveTo(qx - c, qy + c * 0.05);
        x.lineTo(qx - c * 0.25, qy + c * 0.75);
        x.lineTo(qx + c, qy - c * 0.65);
        x.stroke();
        x.lineCap = "butt";
        x.globalAlpha = 1;
      }
    },
    9.4,
    RM
  );

  /* take A: a step jumps the story there */
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>(".ksteps li > button")
  );
  const onSteps = buttons.map((button, i) => {
    const onClick = () => {
      if (RM) {
        step = -1;
        st.t = [1.9, 4, 9.4][i];
        return;
      }
      off = AT[i] - (st.t % TT);
      step = -1;
    };
    button.addEventListener("click", onClick);
    return onClick;
  });

  return {
    update(state) {
      const previous = current;
      current = state;
      if (state.opt !== previous.opt) {
        la = lb = 0;
        pop = 0;
        parts.length = 0;
        off = -(st.t % TT);
        step = -1;
      }
      st.paint();
    },
    cleanup() {
      st.destroy();
      buttons.forEach((button, i) =>
        button.removeEventListener("click", onSteps[i])
      );
    },
  };
}
