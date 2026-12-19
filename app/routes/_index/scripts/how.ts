import type { ImperativeInit } from "~/hooks/useImperativeSection";
import {
  PHONE_QUERY,
  prefersReducedMotion,
} from "~/lib/ui/hooks/useMediaQuery";

export type HowState = {
  /** Steps in the explorer. */
  count: number;
  /** Called to move to another step. */
  onStep: (step: number, fromUser: boolean) => void;
  step: number;
  /** The visitor has taken over: no more auto-play. */
  stopped: boolean;
};

const AUTO_MS = 5000;

/**
 * "From asset to token" (`#how`): plays the four steps on its own, one every
 * 5 seconds, while the stage is at least 40% on screen, until the visitor
 * touches it. On phones a sideways swipe moves one step. Ported from the
 * design's page script.
 */
export const initHow: ImperativeInit<HowState> = (root, initial) => {
  const stage = root.querySelector<HTMLElement>("#stage");
  const explorer = root.querySelector<HTMLElement>(".xp");
  if (!stage || !explorer) return { cleanup: () => undefined };

  let state = initial;
  let timer = 0;
  let x0 = 0;
  let y0 = 0;

  const stop = () => window.clearInterval(timer);
  const onTouched = () => {
    stop();
    state.onStep(state.step, true);
  };
  const onTouchStart = (event: TouchEvent) => {
    x0 = event.touches[0].clientX;
    y0 = event.touches[0].clientY;
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (!window.matchMedia(PHONE_QUERY).matches) return;
    const dx = event.changedTouches[0].clientX - x0;
    const dy = event.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const next =
        dx < 0
          ? Math.min(state.count - 1, state.step + 1)
          : Math.max(0, state.step - 1);
      state.onStep(next, true);
    }
  };

  const reduced = prefersReducedMotion();
  const observer = reduced
    ? null
    : new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            stop();
            if (entry.isIntersecting && !state.stopped) {
              timer = window.setInterval(
                () => state.onStep((state.step + 1) % state.count, false),
                AUTO_MS
              );
            }
          }
        },
        { threshold: 0.4 }
      );
  observer?.observe(stage);
  explorer.addEventListener("pointerdown", onTouched, { once: true });
  explorer.addEventListener("touchstart", onTouchStart, { passive: true });
  explorer.addEventListener("touchend", onTouchEnd, { passive: true });

  return {
    update(next) {
      state = next;
      if (next.stopped) stop();
    },
    cleanup() {
      stop();
      observer?.disconnect();
      explorer.removeEventListener("pointerdown", onTouched);
      explorer.removeEventListener("touchstart", onTouchStart);
      explorer.removeEventListener("touchend", onTouchEnd);
    },
  };
};
