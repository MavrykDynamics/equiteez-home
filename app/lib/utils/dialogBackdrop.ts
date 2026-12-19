import type { MouseEvent, PointerEvent } from "react";

/** Dialogs whose current press began on the dialog itself (its backdrop). */
const pressedOnBackdrop = new WeakSet<EventTarget>();

/**
 * `onPointerDown` for a modal `<dialog>`: remembers whether the press began
 * on the backdrop, so a drag that starts inside the dialog (selecting typed
 * text, say) and ends on the backdrop does not count as a backdrop click.
 */
export const markBackdropPress = (event: PointerEvent<HTMLElement>) => {
  if (event.target === event.currentTarget) {
    pressedOnBackdrop.add(event.currentTarget);
  } else {
    pressedOnBackdrop.delete(event.currentTarget);
  }
};

/** In `onClick`: true when both the press and the click were on the backdrop. */
export const isBackdropClick = (event: MouseEvent<HTMLElement>) => {
  const pressed = pressedOnBackdrop.has(event.currentTarget);
  pressedOnBackdrop.delete(event.currentTarget);
  return pressed && event.target === event.currentTarget;
};
