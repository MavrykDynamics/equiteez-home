import { useEffect, type RefObject } from "react";

import { PHONE_QUERY } from "~/lib/ui/hooks/useMediaQuery";

/** A page element, given as a CSS selector or a React ref. */
export type RPhoneTarget = string | RefObject<HTMLElement | null>;

export const resolvePhoneTarget = (target: RPhoneTarget): HTMLElement | null =>
  typeof target === "string"
    ? document.querySelector<HTMLElement>(target)
    : target.current;

export type SwipeRowHandle = {
  /** Turn the swipe layout on (phones) or off, and refresh the dots. */
  setEnabled: (enabled: boolean) => void;
  destroy: () => void;
};

/**
 * Turns a grid into a horizontal swipe row on phones: toggles `.msw` on the
 * row and keeps a `.mdots` strip (one `<i>` per visible card, the current one
 * `.on`) right after it. Styles live in app/styles/phone.css. Add `.dk` to a
 * dark ancestor for light dots.
 */
export function attachSwipeRow(row: HTMLElement): SwipeRowHandle {
  const dots = document.createElement("div");
  dots.className = "mdots";
  dots.setAttribute("aria-hidden", "true");

  const visibleCards = () =>
    Array.from(row.children).filter(
      (child) => getComputedStyle(child).display !== "none"
    ) as HTMLElement[];

  const sync = () => {
    const cards = visibleCards();
    if (dots.children.length !== cards.length) {
      dots.replaceChildren(...cards.map(() => document.createElement("i")));
    }
    if (!cards.length) return;

    const step =
      (cards[1]
        ? cards[1].offsetLeft - cards[0].offsetLeft
        : row.clientWidth) || 1;
    const max = row.scrollWidth - row.clientWidth;
    const current =
      max > 0 && row.scrollLeft >= max - 2
        ? cards.length - 1
        : Math.round(row.scrollLeft / step);
    Array.from(dots.children).forEach((dot, index) =>
      dot.classList.toggle("on", index === current)
    );
  };

  // insertBefore, not after(): the Cloudflare worker types shadow Element.after.
  row.parentNode?.insertBefore(dots, row.nextSibling);
  row.addEventListener("scroll", sync, { passive: true });

  return {
    setEnabled(enabled) {
      row.classList.toggle("msw", enabled);
      sync();
    },
    destroy() {
      row.removeEventListener("scroll", sync);
      row.classList.remove("msw");
      dots.remove();
    },
  };
}

/**
 * Apply the swipe-row behaviour to one element. RPhoneDock already does this
 * for every entry in the page's `phone.swipe` config; use the hook directly
 * only for rows that mount later (inside a dialog, after a tab switch...).
 */
export function useSwipeRow(target: RPhoneTarget) {
  useEffect(() => {
    const row = resolvePhoneTarget(target);
    if (!row) return;

    const mq = window.matchMedia(PHONE_QUERY);
    const handle = attachSwipeRow(row);
    const apply = () => handle.setEnabled(mq.matches);

    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      handle.destroy();
    };
  }, [target]);
}
