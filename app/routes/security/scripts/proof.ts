import type { ImperativeSection } from "~/hooks/useImperativeSection";
import {
  GREEN_ON_DARK,
  clamp,
  dot,
  prefersReducedMotion,
  stage,
} from "~/lib/diagram";

export type ProofMode = "tested" | "proven";

export type ProofState = {
  /** The segmented control's value. */
  mode: ProofMode;
  /** The selected rule (0 to 2). */
  rule: number;
  /** The diagram moving the control (first view, a rule picked, reduced motion). */
  onMode: (mode: ProofMode) => void;
};

type Case = [
  x: number,
  y: number,
  tested: boolean,
  jitter: number,
  column: number,
];

/**
 * 03 Code (`#cvProof`): a field of dots, one per case. "Tested" lights a few,
 * "Proven" sweeps all of them. Sweeps to proven the first time it is in view,
 * and again each time a rule is picked.
 */
export function initProof(
  root: HTMLElement,
  initial: ProofState
): ImperativeSection<ProofState> {
  const cv = root.querySelector<HTMLCanvasElement>("#cvProof");
  const nEl = root.querySelector<HTMLElement>("#prN");
  if (!cv || !nEl) return { cleanup() {} };

  const RM = prefersReducedMotion();
  let current = initial;
  let pts: Case[] = [];
  let W = 0;
  let H = 0;
  let p = RM ? 1 : 0;
  let target = RM ? 1 : 0;
  let pt = 0;
  let seen = false;
  let tm = 0;
  let ntx = "";

  const build = (w: number, h: number) => {
    const g = clamp(w / 42, 10, 16);
    const cols = Math.max(2, Math.floor(w / g));
    const rows = Math.max(2, Math.floor(h / g));
    const ox = (w - (cols - 1) * g) / 2;
    const oy = (h - (rows - 1) * g) / 2;
    pts = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        pts.push([
          ox + c * g,
          oy + r * g,
          Math.random() < 0.07,
          Math.random(),
          c / (cols - 1),
        ]);
      }
    }
  };
  const go = (proven: boolean) => {
    target = proven ? 1 : 0;
  };
  const setSeg = (v: ProofMode) => {
    current.onMode(v);
    go(v === "proven");
  };

  const st = stage(
    cv,
    (x, w, h, t) => {
      if (w !== W || h !== H) {
        W = w;
        H = h;
        build(w, h);
      }
      const dt = clamp(t - pt, 0, 0.05);
      pt = t;
      p = RM ? target : p + clamp(target - p, -dt * 0.62, dt * 0.62);
      const f = p * 1.3 - 0.14;
      for (const [a, b, tst, j, c] of pts) {
        const d = f - (c + j * 0.12);
        if (d > 0) {
          const fl = d < 0.07 ? 1 - d / 0.07 : 0;
          x.globalAlpha = 1;
          dot(x, a, b, 2.3 + fl * 1.6, fl > 0.5 ? "#fff" : GREEN_ON_DARK);
        } else if (tst) {
          x.globalAlpha = 1;
          dot(x, a, b, 2.3, GREEN_ON_DARK);
        } else {
          x.globalAlpha = 0.16;
          dot(x, a, b, 1.7, "#fff");
        }
      }
      x.globalAlpha = 1;
      const s =
        p > 0.985
          ? "Every one"
          : p < 0.015
            ? "A few"
            : Math.round(7 + 93 * p) + "%";
      if (s !== ntx) {
        ntx = s;
        nEl.textContent = s;
        nEl.classList.toggle("all", p > 0.985);
      }
    },
    1,
    RM
  );

  let io: IntersectionObserver | null = null;
  if (RM) {
    setSeg("proven");
  } else {
    io = new IntersectionObserver(
      (es, o) => {
        if (es[0].isIntersecting && !seen) {
          seen = true;
          o.disconnect();
          tm = window.setTimeout(() => setSeg("proven"), 1500);
        }
      },
      { threshold: 0.5 }
    );
    io.observe(cv);
  }

  return {
    update(state) {
      const previous = current;
      current = state;
      if (state.rule !== previous.rule && !RM) {
        window.clearTimeout(tm);
        seen = true;
        io?.disconnect();
        W = 0;
        p = 0;
        setSeg("tested");
        tm = window.setTimeout(() => setSeg("proven"), 900);
        return;
      }
      if (state.mode !== previous.mode) go(state.mode === "proven");
    },
    cleanup() {
      st.destroy();
      io?.disconnect();
      window.clearTimeout(tm);
    },
  };
}
