import type { ImperativeInit } from "~/hooks/useImperativeSection";
import { pinProgress, scrollPinTo } from "~/lib/utils/scroll";
import { swipePosition } from "~/layouts/RPhoneDock/phoneLayer";
import {
  PHONE_QUERY,
  REDUCED_MOTION_QUERY,
} from "~/lib/ui/hooks/useMediaQuery";

import { OWN_STOPS } from "./stops";

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
/** Smootherstep. */
const ease = (input: number) => {
  const t = clamp(input);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
/* poses: closed 0, fanned .25, presented .5, hold to .56, flat diagram .74;
   "The manager" opens only once the diagram is complete (DONE) */
const POSES = [0, 0.25, 0.5, 0.56, 0.74];
const DONE = 0.74;
const pose = (p: number, v: readonly number[]) => {
  const w = [v[0], v[1], v[2], v[2], v[3]];
  for (let i = 0; i < 4; i += 1) {
    if (p <= POSES[i + 1]) {
      return (
        w[i] +
        (w[i + 1] - w[i]) * ease((p - POSES[i]) / (POSES[i + 1] - POSES[i]))
      );
    }
  }
  return w[4];
};
/** Phones: where each of the four swipe cards puts the drawing. */
const PHONE_POSES = [0.12, 0.33, 0.53, 1];

type Bounds = { left: number; right: number };

/**
 * "A real asset behind every token" (`#own`): the scroll opens the stack of
 * cards as an exploded view, then flattens it into the function diagram,
 * while the four numbered steps open in turn. On phones the steps are a
 * swipe row that drives the same drawing. Ported from the design's page
 * script: same poses, easing and smoothing. The loop runs only while the
 * section is on screen and still moving.
 */
export const initOwn: ImperativeInit<undefined> = (root) => {
  const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector);
  const pin = q("#o_a");
  const stack = q("#o_stack");
  const list = q("#o_steps");
  const dia = q("#o_dia");
  const eq = q("#o_eq");
  const docs = q("#o_docs");
  const hint = q("#o_hint");
  const dotsBox = q("#o_dots");
  const pT = q("#o_pT");
  const pC = q("#o_pC");
  const pP = q("#o_pP");
  const pA = q("#o_pA");
  const tags = [q("#o_tT"), q("#o_tC"), q("#o_tP"), q("#o_tA")];
  const scene = stack?.parentElement;
  if (
    !pin ||
    !stack ||
    !list ||
    !dia ||
    !eq ||
    !docs ||
    !hint ||
    !dotsBox ||
    !pT ||
    !pC ||
    !pP ||
    !pA ||
    !scene ||
    tags.some((tag) => !tag)
  ) {
    return { cleanup: () => undefined };
  }
  const [tT, tC, tP, tA] = tags as HTMLElement[];
  const items = Array.from(list.children) as HTMLElement[];
  const dots = Array.from(dotsBox.children) as HTMLElement[];
  const cards = [pT, pC, pP, pA];
  const phone = window.matchMedia(PHONE_QUERY);
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);

  let target = 0;
  let p = 0;
  let mx = 0;
  let my = 0;
  let cx = 0;
  let cy = 0;
  let frame = 0;
  /* until the observer first reports, so the first frame always draws */
  let visible = true;
  let jump = false;
  /** Phones: the swipe row's progress and step, or null on desktop. */
  let phoneTarget: number | null = null;
  let phoneStep: number | null = null;
  /* sizes read once per change, not every frame */
  let sh = 0;
  let sw = 0;
  let u = 1;
  let wide = false;
  /** How far the stack steps back when fanned out and when fully opened
   *  (1 = full size), and how far it moves down to stay centred. */
  let fanned = 1;
  let opened = 1;
  let drop = 0;

  const measure = () => {
    sh = scene.clientHeight;
    sw = scene.clientWidth;
    /* card size is set in CSS; u converts diagram units to this card's scale */
    u = stack.clientWidth / 320;
    wide = window.innerWidth >= 900;
    /* phones: the drawing area is short, so the opening stack steps back to
       stay between the header and the heading */
    const room = phone.matches ? sh / stack.clientWidth : Infinity;
    fanned = Math.min(1, room * 0.62);
    opened = Math.min(1, room * 0.52);
    drop = phone.matches ? sh * 0.1 : 0;
  };

  const kick = () => {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  };

  /* the last step lands at the very end of the scroll, then the page moves on */
  const read = () => {
    if (phoneTarget != null) {
      target = phoneTarget;
    } else {
      // the drawing's own scale runs a little past the end of the pin
      target = pinProgress(pin, 1.095);
    }
    kick();
  };

  const syncPhone = () => {
    if (!phone.matches) {
      phoneTarget = null;
      phoneStep = null;
      read();
      return;
    }
    const x = swipePosition(list, items);
    const i = Math.floor(x);
    const f = x - i;
    phoneTarget =
      i >= 3 ? 1 : PHONE_POSES[i] + (PHONE_POSES[i + 1] - PHONE_POSES[i]) * f;
    phoneStep = Math.round(x);
    dots.forEach((dot, k) => dot.classList.toggle("on", k === phoneStep));
    read();
  };

  const onDot = (event: MouseEvent) => {
    const dot = (event.target as Element).closest("button");
    const i = dot ? dots.indexOf(dot) : -1;
    if (i < 0) return;
    list.scrollTo({
      left:
        i >= 3 ? list.scrollWidth : items[i].offsetLeft - items[0].offsetLeft,
      behavior: "smooth",
    });
  };
  /* keyboard: a term in a closed step gets focus, so the page moves to that
     step (phones need nothing: focus already scrolls the swipe row) */
  const onFocusIn = (event: FocusEvent) => {
    if (phone.matches) return;
    const i = items.findIndex((item) => item.contains(event.target as Node));
    if (i < 0 || items[i].classList.contains("open")) return;
    scrollPinTo(pin, OWN_STOPS[i]);
    jump = true;
    read();
  };
  const onPointerMove = (event: PointerEvent) => {
    const r = scene.getBoundingClientRect();
    mx = (event.clientX - r.left) / r.width - 0.5;
    my = (event.clientY - r.top) / r.height - 0.5;
    kick();
  };
  const onPointerLeave = () => {
    mx = 0;
    my = 0;
    kick();
  };

  const place = (
    tag: HTMLElement,
    el: HTMLElement,
    on: boolean,
    side: number,
    U: Bounds,
    S: DOMRect
  ) => {
    tag.classList.toggle("on", on);
    if (!on) return;
    const anchor = el.querySelector(".oan");
    const label = tag.firstElementChild as HTMLElement | null;
    if (!anchor || !label) return;
    const r = anchor.getBoundingClientRect();
    const ax = r.left - S.left;
    const ay = r.top - S.top;
    const tw = label.offsetWidth + 10;
    if (side > 0) {
      const lw = Math.max(
        16,
        Math.min(U.right - S.left + 18 - ax, S.width - ax - tw - 4)
      );
      tag.style.setProperty("--lw", `${lw}px`);
      tag.style.transform = `translate(${ax}px,${ay - 11}px)`;
    } else {
      const lw = Math.max(
        16,
        Math.min(ax - (U.left - S.left - 18), ax - tw - 4)
      );
      tag.style.setProperty("--lw", `${lw}px`);
      tag.style.transform = `translate(${ax - lw - tw}px,${ay - 11}px)`;
    }
  };

  /* each value eases toward its target; the last step snaps, then the loop rests until the next scroll, swipe or pointer move */
  const near = (a: number, b: number, eps: number) => Math.abs(a - b) < eps;
  const draw = () => {
    frame = 0;
    p =
      reduced.matches || jump || near(p, target, 5e-5)
        ? target
        : p + (target - p) * 0.07;
    cx = jump || near(cx, mx, 1e-4) ? mx : cx + (mx - cx) * 0.05;
    cy = jump || near(cy, my, 1e-4) ? my : cy + (my - cy) * 0.05;
    jump = false;
    const m = Math.min(1.15, sh / 640, sw / 450);
    const flat = ease((p - 0.56) / 0.18);
    const live = 1 - flat;
    const d = m / u;
    stack.style.transform = `translate(-50%,-50%) translateY(${pose(p, [0, drop, drop * 0.4, 0]) - 0.125 * sh * flat}px) rotateX(${pose(p, [61, 61, 40, 0]) - cy * 3 * live}deg) rotateZ(${pose(p, [-38, -33, -20, 0]) + cx * 4 * live}deg) scale(${pose(p, [1, 0.95 * fanned, 0.92 * opened, 1])}) scaleZ(${pose(p, [1, fanned, opened, 1])})`;
    pT.style.transform = `translate3d(${pose(p, [0, 12 * u, 56 * u, -90 * m])}px,${pose(p, [0, -16 * u, -76 * u, -250 * m])}px,${pose(p, [15, 300, 350, 0]) * u}px) rotateZ(${pose(p, [0, 5, 8, 0])}deg) rotateX(${pose(p, [0, -3, -1, 0])}deg) scale(${pose(p, [1, 1, 1, 0.5 * d])})`;
    pC.style.transform = `translate3d(${pose(p, [0, 6 * u, 34 * u, 0])}px,${pose(p, [0, -8 * u, -50 * u, 60 * m])}px,${pose(p, [10, 196, 236, 0]) * u}px) rotateZ(${pose(p, [0, 2.5, 4, 0])}deg) scale(${pose(p, [1, 1, 1, 1.3 * d])},${pose(p, [1, 1, 1, 1.38 * d])})`;
    pC.style.opacity = String(ease((p - 0.06) / 0.15));
    pP.style.transform = `translate3d(${pose(p, [0, 2 * u, 14 * u, -90 * m])}px,${pose(p, [0, -2 * u, -32 * u, -20 * m])}px,${pose(p, [5, 96, 132, 1]) * u}px) rotateZ(${pose(p, [0, -1.5, -2.5, 0])}deg) scale(${pose(p, [1, 1, 1, 0.5 * d])})`;
    pA.style.transform = `translate3d(${pose(p, [0, -6 * u, -26 * u, -90 * m])}px,${pose(p, [0, 8 * u, 50 * u, 130 * m])}px,${flat}px) rotateZ(${pose(p, [0, -3.5, -7, 0])}deg) scale(${pose(p, [1, 1.02, 1.28, 0.5 * d])})`;
    stack.style.setProperty("--sb", `${16 + p * 26}px`);
    stack.style.setProperty("--so", String((0.45 - p * 0.2) * live));
    dia.style.opacity = String(ease((p - 0.69) / 0.05));
    dia.style.transform = `scale(${m})`;
    const step =
      phoneStep != null
        ? phoneStep
        : p < 0.19
          ? 0
          : p < 0.4
            ? 1
            : p < DONE
              ? 2
              : 3;
    items.forEach((item, i) => {
      // wide screens keep every step already passed open, so the finished
      // picture shows all four in full; upright tablets show one at a time
      item.classList.toggle(
        "on",
        (wide && (p >= DONE || i < step)) || i === step
      );
      item.classList.toggle("open", i === step);
      item.classList.toggle("done", i < step);
    });
    eq.classList.toggle("on", p >= DONE);
    docs.classList.toggle("on", p >= DONE);
    hint.style.opacity = p > 0.03 ? "0" : "1";
    const showTags = p < 0.54;
    const S = scene.getBoundingClientRect();
    const rects = cards.map((card) => card.getBoundingClientRect());
    const U = {
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
    };
    place(tT, pT, showTags && p > 0.05, 1, U, S);
    place(tC, pC, showTags && p > 0.19, -1, U, S);
    place(tP, pP, showTags && p > 0.3, 1, U, S);
    place(tA, pA, showTags && p > 0.4, -1, U, S);
    if (p !== target || cx !== mx || cy !== my) kick();
  };

  const onResize = () => {
    measure();
    read();
  };
  const sized = new ResizeObserver(() => {
    measure();
    kick();
  });
  /* off screen the loop sleeps; it would have caught up there, so it starts from the target */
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

  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", onResize);
  list.addEventListener("scroll", syncPhone, { passive: true });
  dotsBox.addEventListener("click", onDot);
  list.addEventListener("focusin", onFocusIn);
  scene.addEventListener("pointermove", onPointerMove);
  scene.addEventListener("pointerleave", onPointerLeave);
  phone.addEventListener("change", syncPhone);
  measure();
  syncPhone();
  seen.observe(root);
  sized.observe(scene);
  sized.observe(stack);

  return {
    cleanup() {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", onResize);
      list.removeEventListener("scroll", syncPhone);
      dotsBox.removeEventListener("click", onDot);
      list.removeEventListener("focusin", onFocusIn);
      scene.removeEventListener("pointermove", onPointerMove);
      scene.removeEventListener("pointerleave", onPointerLeave);
      phone.removeEventListener("change", syncPhone);
    },
  };
};
