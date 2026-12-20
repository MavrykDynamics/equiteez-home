import type { ImperativeInit } from "~/hooks/useImperativeSection";
import { REDUCED_MOTION_QUERY } from "~/lib/ui/hooks/useMediaQuery";

/** Stops of "A real asset behind every token", one per step. */
export const OWN_STOPS = [0, 0.27, 0.5, 0.84] as const;

/** The two pinned sections and their stops (fractions of their scroll length). */
const SECTIONS: ReadonlyArray<readonly [string, readonly number[]]> = [
  ["#o_a", OWN_STOPS],
  ["#home-calc", [0, 0.2128, 0.4255, 0.6383, 0.89]],
];

const KEYS_INSIDE =
  "input,textarea,select,button,a,[role=slider],[tabindex],[data-slot=slider] *,[data-slot=segmented-control] *,[data-slot=switch]";

/**
 * One gesture, one stop. Inside the two pinned sections a wheel or trackpad
 * gesture, short or long, moves exactly one stop; the rest of that gesture
 * is ignored. Arrow, Page and Space keys do the same. Outside them the page
 * scrolls normally. Touch screens use CSS scroll snapping on the `.stop`
 * markers instead. Ported from the design's page script, same timing and
 * easing. `root` is any element inside the page's `<main>`.
 */
export const initStops: ImperativeInit<undefined> = (root) => {
  const page = root.closest("main") ?? root.ownerDocument.body;
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  let zones: number[][] = [];
  let anim = 0;
  let busy = false;
  let lastWheel = 0;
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
    const duration = Math.min(1000, 520 + Math.abs(dist) * 0.28);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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
    const fresh = now - lastWheel > 160;
    lastWheel = now;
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

  measure();
  const late = window.setTimeout(measure, 1500);
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);

  return {
    cleanup() {
      cancelAnimationFrame(anim);
      window.clearTimeout(late);
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    },
  };
};
