import clsx from "clsx";
import { useEffect, useRef, type ReactNode } from "react";

import { isBackdropClick, markBackdropPress } from "~/lib/utils/dialogBackdrop";

export type CustomPopupProps = {
  children: ReactNode;
  /** Classes on the `<dialog>`, e.g. "pop" (the design's popup) plus a variant. */
  className?: string;
  /** Label of the X button. */
  closeLabel?: string;
  /** Whether the popup is open. */
  isOpen: boolean;
  /** Id of the popup's heading (`aria-labelledby`). */
  labelledBy: string;
  /** Called on the X, Escape or a click on the backdrop. */
  onClose: () => void;
};

/**
 * The site's popup shell: a native modal `<dialog>` (focus is trapped and the
 * page behind is inert), styled by the design's `.pop` rules in
 * app/styles/index.css. Closes on the X button (`.x`), Escape or a backdrop
 * click, and gives focus back to whatever opened it.
 */
const CustomPopup = ({
  children,
  className,
  closeLabel = "Close",
  isOpen,
  labelledBy,
  onClose,
}: CustomPopupProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    // Clicks on the backdrop land on the dialog itself. Keyboard users close
    // it with Escape (onCancel) or the X button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      aria-labelledby={labelledBy}
      className={clsx(className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (isBackdropClick(event)) onClose();
      }}
      onPointerDown={markBackdropPress}
      ref={dialogRef}
    >
      {isOpen ? (
        <>
          <button
            aria-label={closeLabel}
            className="x"
            onClick={onClose}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 14 14">
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
          {children}
        </>
      ) : null}
    </dialog>
  );
};

export default CustomPopup;
