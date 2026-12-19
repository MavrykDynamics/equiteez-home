import type { RefObject } from "react";

/** A page element, given as a CSS selector or a React ref. */
export type RPhoneTarget = string | RefObject<HTMLElement | null>;

export const resolvePhoneTarget = (target: RPhoneTarget): HTMLElement | null =>
  typeof target === "string"
    ? document.querySelector<HTMLElement>(target)
    : target.current;

/**
 * Where a phone swipe row is scrolled to, counted in cards: 0 on the first,
 * 1.5 halfway between the second and the third, and the last index once the
 * row is scrolled to its end (the last card never reaches the left edge).
 */
export function swipePosition(row: HTMLElement, cards: readonly HTMLElement[]) {
  const last = cards.length - 1;
  const step =
    (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : row.clientWidth) ||
    1;
  const max = row.scrollWidth - row.clientWidth;
  return max > 0 && row.scrollLeft >= max - 2
    ? last
    : Math.min(last, row.scrollLeft / step);
}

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

    const current = Math.round(swipePosition(row, cards));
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
