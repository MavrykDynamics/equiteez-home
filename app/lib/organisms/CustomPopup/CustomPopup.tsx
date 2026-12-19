import clsx from "clsx";
import type { ReactNode } from "react";

import { useModalDialog } from "~/lib/ui/hooks/useModalDialog";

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
  const { dialogProps } = useModalDialog({ isOpen, onClose });

  return (
    // Escape, a backdrop click and the X button close it (useModalDialog).
    <dialog
      aria-labelledby={labelledBy}
      className={clsx(className)}
      {...dialogProps}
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
