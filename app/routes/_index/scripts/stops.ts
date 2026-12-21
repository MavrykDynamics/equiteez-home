import type { ImperativeInit } from "~/hooks/useImperativeSection";
import { REDUCED_MOTION_QUERY } from "~/lib/ui/hooks/useMediaQuery";

/** Stops of "A real asset behind every token", one per step. The last sits at
 *  the very end of the pinned scroll, so the next scroll moves straight on. */
export const OWN_STOPS = [0, 0.3214, 0.5952, 1] as const;

/** Stops of the calculator: its four questions, then the answer, evenly
 *  spaced. The answer sits at the very end of the pinned scroll, so the next
 *  scroll after it moves straight on to the next section. */
export const CALC_STOPS = [0, 0.25, 0.5, 0.75, 1] as const;

/** The two pinned sections and their stops (fractions of their scroll length). */
const SECTIONS: ReadonlyArray<readonly [string, readonly number[]]> = [
  ["#o_a", OWN_STOPS],
  ["#home-calc", CALC_STOPS],
];

/** Fired on `window` with detail 1 or -1 to move one stop, the way a wheel
 *  gesture does (the calculator's Back and Next buttons). */
export const STOP_STEP_EVENT = "stops:step";

const KEYS_INSIDE =
  "input,textarea,select,button,a,[role=slider],[tabindex],[data-slot=slider] *,[data-slot=segmented-control] *,[data-slot=switch]";

/**
 * One gesture, one stop. Inside the two pinned sections a wheel or trackpad
 * gesture, short or long, moves exactly one stop; the rest of that gesture
 * is ignored. Arrow, Page and Space keys do the same. Outside them the page
 * scrolls normally. Touch screens use CSS scroll snapping on the `.stop`
 * markers instead. The glide starts at full speed and eases out, so the
 * page answers a gesture at once (the sections smooth the start themselves).
 * `root` is any element inside the page's `<main>`.
 */
export const initStops: ImperativeInit<undefined> = (root) => {
  const page = root.closest("main") ?? root.ownerDocument.body;
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  let zones: number[][] = [];
  let anim = 0;
  let busy = false;
  let lastWheel = 0;
  let lastDelta = 0;
  let consumed = false;

  const measure = () => {
    zones = SECTIONS.map(([selector, fractions]) => {
      const el = page.querySelector<HTMLElement>(selector);
      if (!el) return null;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const h = el.offsetHeight - window.innerHeight;
      return fractions.map((f) => Math.round(top + h * f));
    }).filter((zone): zone is number[] => !!zone);
  };

  const go = (to: number) => {
    cancelAnimationFrame(anim);
    const from = window.scrollY;
    const dist = to - from;
    if (reduced.matches || Math.abs(dist) < 2) {
      window.scrollTo({ top: to, behavior: "instant" });
      return;
    }
    busy = true;
    const duration = Math.min(760, 440 + Math.abs(dist) * 0.2);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: from + dist * e, behavior: "instant" });
      if (t < 1) anim = requestAnimationFrame(step);
      else busy = false;
    };
    anim = requestAnimationFrame(step);
  };

  /* which stop a move in direction dir should land on, or null to leave the page alone */
  const targetFor = (dir: number) => {
    const y = window.scrollY;
    const near = window.innerHeight * 0.5;
    for (const stops of zones) {
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (y < first - near || y > last + near) continue;
      if (dir > 0) {
        if (y >= last - 3) return null;
        return stops.find((v) => v > y + 3) ?? null;
      }
      if (y <= first + 3) return null;
      return [...stops].reverse().find((v) => v < y - 3) ?? null;
    }
    return null;
  };

  const dialogOpen = () => !!document.querySelector("dialog[open]");

  const onWheel = (event: WheelEvent) => {
    if (
      event.ctrlKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      dialogOpen()
    ) {
      return;
    }
    const now = performance.now();
    const size = Math.abs(event.deltaY);
    /* a new gesture: a pause, or a push clearly stronger than the fading
       tail of the last one (a second flick while a trackpad still coasts) */
    const fresh = now - lastWheel > 160 || size > lastDelta * 1.6 + 8;
    lastWheel = now;
    lastDelta = size;
    if (fresh) consumed = false;
    if (busy) {
      event.preventDefault();
      return;
    }
    if (Math.abs(event.deltaY) < 3) return;
    if (consumed) {
      event.preventDefault();
      return;
    }
    const to = targetFor(Math.sign(event.deltaY));
    if (to == null) return;
    event.preventDefault();
    consumed = true;
    go(to);
  };

  const onKey = (event: KeyboardEvent) => {
    const k = event.key;
    const dir =
      k === "ArrowDown" || k === "PageDown" || (k === " " && !event.shiftKey)
        ? 1
        : k === "ArrowUp" || k === "PageUp" || (k === " " && event.shiftKey)
          ? -1
          : 0;
    if (!dir || event.defaultPrevented || dialogOpen()) return;
    const active = document.activeElement;
    if (active && active !== document.body && active.matches(KEYS_INSIDE)) {
      return;
    }
    if (busy) {
      event.preventDefault();
      return;
    }
    const to = targetFor(dir);
    if (to == null) return;
    event.preventDefault();
    go(to);
  };

  const onStep = (event: Event) => {
    if (busy) return;
    const to = targetFor((event as CustomEvent<number>).detail);
    if (to != null) go(to);
  };

  measure();
  const late = window.setTimeout(measure, 1500);
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener(STOP_STEP_EVENT, onStep);

  return {
    cleanup() {
      cancelAnimationFrame(anim);
      window.clearTimeout(late);
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(STOP_STEP_EVENT, onStep);
    },
  };
};
