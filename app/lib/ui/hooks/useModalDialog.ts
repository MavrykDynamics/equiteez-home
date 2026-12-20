import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";

import { isBackdropClick, markBackdropPress } from "~/lib/utils/dialogBackdrop";

import {
  prefersReducedMotion,
  useIsomorphicLayoutEffect,
} from "./useMediaQuery";
import { useUpdatableRef } from "./useUpdatableRef";

/**
 * A backdrop click this soon after opening is the second click of a
 * double-click on the link that opened the dialog, not a request to close.
 */
const OPEN_GRACE_MS = 300;

/** Who opened each dialog (see returnTarget). */
const openers = new WeakMap<HTMLDialogElement, HTMLElement>();

/**
 * Where focus goes when a dialog closes: whatever opened it, or, when that
 * sat in a dialog that has closed since (a menu link that opened a popup),
 * whatever opened that dialog.
 */
function returnTarget(opener: HTMLElement | null) {
  let target = opener;
  for (let hops = 0; target && hops < 5; hops += 1) {
    const host = target.closest("dialog");
    if (!host || host.open) break;
    target = openers.get(host) ?? null;
  }
  return target?.isConnected ? target : null;
}

export type UseModalDialogOptions = {
  /** Whether the dialog should be open. */
  isOpen: boolean;
  /** Called on Escape or a backdrop click: the owner sets `isOpen` to false. */
  onClose: () => void;
  /**
   * How long the close animation runs before the dialog really closes, in ms.
   * 0 (the default) closes at once, as does a reduced-motion setting.
   */
  closeMs?: number;
  /** Runs right after `showModal()`, before the first paint of the open dialog. */
  onShow?: (dialog: HTMLDialogElement) => void;
};

/**
 * The wiring every modal `<dialog>` on the site shares (popups, side menu,
 * asset sheet, calculator): `showModal()` when `isOpen` turns true (focus is
 * trapped, the page behind is inert), `isIn` on the next frame so a slide-in
 * transition runs, and on close `isIn` drops and the dialog really closes
 * after `closeMs`. Escape and a backdrop click call `onClose`, so they get the
 * same animated close. Focus goes back to whatever opened the dialog, also
 * when its owner unmounts while it is open.
 *
 * Spread `dialogProps` on the `<dialog>`. `isShown` stays true until the
 * dialog has really closed, so `isShown && !isOpen` is the closing phase.
 */
export function useModalDialog({
  closeMs = 0,
  isOpen,
  onClose,
  onShow,
}: UseModalDialogOptions) {
  const ref = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const openedAtRef = useRef(0);
  const onShowRef = useUpdatableRef(onShow);
  const [isIn, setIsIn] = useState(false);
  const [isShown, setIsShown] = useState(false);

  const closeNow = (dialog: HTMLDialogElement) => {
    if (dialog.open) dialog.close();
    setIsShown(false);
    const opener = returnTarget(openerRef.current);
    openerRef.current = null;
    opener?.focus({ preventScroll: true });
  };

  useIsomorphicLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        openerRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        if (openerRef.current) openers.set(dialog, openerRef.current);
        dialog.showModal();
        openedAtRef.current = performance.now();
        onShowRef.current?.(dialog);
      }
      setIsShown(true);
      const frame = requestAnimationFrame(() => setIsIn(true));
      return () => cancelAnimationFrame(frame);
    }

    setIsIn(false);
    if (!dialog.open) return;
    const timer = window.setTimeout(
      () => closeNow(dialog),
      prefersReducedMotion() ? 0 : closeMs
    );
    return () => window.clearTimeout(timer);
  }, [closeMs, isOpen]);

  // The owner unmounting with the dialog open (a popup rendered only while
  // open): close it and give focus back. A layout effect, so when one popup
  // hands over to the next (Stake's button opening the sign-up), focus is
  // back on the first popup's opener before the next one records its own.
  useIsomorphicLayoutEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) closeNow(dialog);
    };
  }, []);

  const dialogProps = {
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
      // Escape: run the animated close instead of the instant native one.
      event.preventDefault();
      onClose();
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      // Clicks on the backdrop land on the dialog itself.
      if (!isBackdropClick(event)) return;
      if (performance.now() - openedAtRef.current < OPEN_GRACE_MS) return;
      onClose();
    },
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) =>
      markBackdropPress(event),
    ref,
  };

  return { dialogProps, isIn, isShown, ref };
}
