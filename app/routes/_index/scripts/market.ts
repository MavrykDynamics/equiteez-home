import type { ImperativeInit } from "~/hooks/useImperativeSection";

import type { AssetClass } from "../home.data";
import { prefersReducedMotion } from "~/lib/ui/hooks/useMediaQuery";

export type MarketState = {
  /** The selected asset class. */
  cls: AssetClass;
  /** Bumped when a class tab is clicked: the carousel scrolls to that class. */
  jump: number;
  /** The carousel moved into another class: the tabs follow it. */
  onFollow: (cls: AssetClass) => void;
};

const isClass = (value: string | undefined): value is AssetClass =>
  !!value && ["re", "pc", "co", "tr", "in", "eq"].includes(value);

/**
 * The marketplace carousel (`#rail`): one row of cards across every class.
 * The class tabs follow the scroll position; clicking a tab scrolls to that
 * class's first card; the arrow buttons and the arrow keys move one card.
 * Ported from the design's page script, same geometry and timing.
 */
export const initMarket: ImperativeInit<MarketState> = (root, initial) => {
  const rail = root.querySelector<HTMLElement>("#rail");
  const prev = root.querySelector<HTMLButtonElement>("#prev");
  const next = root.querySelector<HTMLButtonElement>("#next");
  if (!rail || !prev || !next) return { cleanup: () => undefined };

  const smooth = () => (prefersReducedMotion() ? "auto" : "smooth");
  let { onFollow } = initial;
  let jump = initial.jump;
  let follow = true;
  let frame = 0;
  let lockTimer = 0;

  const cards = () => Array.from(rail.children) as HTMLElement[];

  const navButtons = () => {
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
  };

  const track = () => {
    frame = 0;
    if (!follow) return;
    const all = cards();
    if (!all.length) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const width = all[0].offsetWidth;
    const tail = Math.max(0, rail.clientWidth - width);
    const x =
      rail.scrollLeft + width / 2 + Math.max(0, rail.scrollLeft - (max - tail));
    let hit = all[0];
    for (const card of all) {
      if (card.offsetLeft - rail.offsetLeft <= x) hit = card;
    }
    if (isClass(hit.dataset.c)) onFollow(hit.dataset.c);
  };

  const onScroll = () => {
    navButtons();
    if (!frame) frame = requestAnimationFrame(track);
  };
  const release = () => {
    window.clearTimeout(lockTimer);
    lockTimer = window.setTimeout(() => {
      follow = true;
    }, 120);
  };
  const resume = () => {
    follow = true;
  };
  const step = (direction: number) => {
    follow = true;
    const width = rail.querySelector<HTMLElement>(".card")?.offsetWidth || 300;
    rail.scrollBy({ left: direction * (width + 16), behavior: smooth() });
  };
  const goTo = (cls: AssetClass) => {
    const first = rail.querySelector<HTMLElement>(`.card[data-c="${cls}"]`);
    if (!first) return;
    follow = false;
    window.clearTimeout(lockTimer);
    lockTimer = window.setTimeout(() => {
      follow = true;
    }, 1200);
    rail.scrollTo({
      left: first.offsetLeft - rail.offsetLeft - 2,
      behavior: smooth(),
    });
  };
  const onPrev = () => step(-1);
  const onNext = () => step(1);
  /* the rail would also scroll itself on the arrow keys: one move per press */
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  };

  rail.addEventListener("scroll", onScroll, { passive: true });
  rail.addEventListener("scrollend", release);
  const touches = ["pointerdown", "wheel", "touchstart"] as const;
  touches.forEach((name) =>
    rail.addEventListener(name, resume, { passive: true })
  );
  rail.addEventListener("keydown", onKey);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);
  window.addEventListener("resize", navButtons);
  navButtons();

  return {
    update(state) {
      onFollow = state.onFollow;
      if (state.jump !== jump) {
        jump = state.jump;
        goTo(state.cls);
      }
    },
    cleanup() {
      cancelAnimationFrame(frame);
      window.clearTimeout(lockTimer);
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scrollend", release);
      touches.forEach((name) => rail.removeEventListener(name, resume));
      rail.removeEventListener("keydown", onKey);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      window.removeEventListener("resize", navButtons);
    },
  };
};
