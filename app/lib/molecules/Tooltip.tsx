import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useIsomorphicLayoutEffect } from "~/lib/ui/hooks/useMediaQuery";

export type TooltipProps = {
  /** The clickable term (inside the trigger button). */
  children: ReactNode;
  /**
   * Popover body. It renders in a `<span>` so a term can sit inside a
   * paragraph: keep it to text and inline elements.
   */
  content: ReactNode;
  /** Class on the popover body (`data-slot="popover-content"`). */
  contentClassName?: string;
  /** Class on the trigger button. Default "term" (dotted underline). */
  triggerClassName?: string;
};

/** Gap between trigger and popover, and minimum distance from the viewport edge. */
const GAP = 4;
const EDGE = 8;

/** React 18's types lack the `popover` attribute; React renders it as given. */
const POPOVER_ATTRIBUTE: Record<string, string> = { popover: "manual" };

type Placement = { left: number; side: "bottom" | "top"; top: number };

/**
 * Click-to-open popover for explaining a term: a trigger `<button>` and the
 * popover body, with the design's `data-slot` names. Opens below the trigger, centred and kept 8px inside the
 * viewport, flipping above when there is no room. Uses the browser's top
 * layer (`popover="manual"`), so it is never clipped by a parent, including
 * inside a modal dialog. Closes on Escape (focus returns to the trigger), a
 * click outside, focus moving outside, or a second click on the trigger.
 */
export function Tooltip({
  children,
  content,
  contentClassName,
  triggerClassName = "term",
}: TooltipProps) {
  const baseId = useId();
  const triggerId = `${baseId}trigger`;
  const contentId = `${baseId}content`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);

  const place = useCallback(() => {
    const button = triggerRef.current;
    const content = contentRef.current;
    if (!button || !content) return;

    const anchor = button.getBoundingClientRect();
    const width = content.offsetWidth;
    const height = content.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const left = Math.min(
      Math.max(EDGE, anchor.left + anchor.width / 2 - width / 2),
      Math.max(EDGE, viewportWidth - width - EDGE)
    );
    const fitsBelow = anchor.bottom + GAP + height + EDGE <= viewportHeight;
    const side =
      fitsBelow || anchor.top < viewportHeight - anchor.bottom
        ? "bottom"
        : "top";
    const top =
      side === "bottom" ? anchor.bottom + GAP : anchor.top - GAP - height;

    setPlacement({ left: Math.round(left), side, top: Math.round(top) });
  }, []);

  // Show in the top layer, then measure and place before the frame paints.
  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    if (!isOpen) {
      if (
        typeof content.hidePopover === "function" &&
        content.matches(":popover-open")
      ) {
        content.hidePopover();
      }
      setPlacement(null);
      return;
    }

    if (typeof content.showPopover === "function") content.showPopover();
    place();
  }, [isOpen, place]);

  // Move focus into the popover once it is placed (it is visibility:hidden,
  // so not focusable, until then).
  const isPlaced = placement !== null;
  useIsomorphicLayoutEffect(() => {
    if (isOpen && isPlaced) contentRef.current?.focus({ preventScroll: true });
  }, [isOpen, isPlaced]);

  useEffect(() => {
    if (!isOpen) return;

    const close = (returnFocus: boolean) => {
      setIsOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        contentRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      close(false);
    };
    // Tabbing past the popover closes it, as a click outside does.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node;
      if (
        contentRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      close(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { capture: true, passive: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, { capture: true });
    };
  }, [isOpen, place]);

  const state = isOpen ? { "data-open": "" } : { "data-closed": "" };
  const contentStyle: CSSProperties = {
    inset: placement
      ? `${placement.top}px auto auto ${placement.left}px`
      : "0px auto auto 0px",
    margin: 0,
    position: "fixed",
    visibility: placement ? undefined : "hidden",
    // Only matters where the popover top layer is unsupported.
    zIndex: 1000,
  };

  return (
    <>
      <button
        {...state}
        aria-controls={contentId}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={triggerClassName}
        data-slot="popover-trigger"
        id={triggerId}
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        {children}
      </button>
      <span
        {...state}
        aria-labelledby={triggerId}
        className={contentClassName}
        data-align="center"
        data-presentation="popover"
        data-side={placement?.side ?? "bottom"}
        data-slot="popover-content"
        hidden={!isOpen}
        id={contentId}
        {...POPOVER_ATTRIBUTE}
        ref={contentRef}
        role="dialog"
        style={contentStyle}
        tabIndex={-1}
      >
        {content}
      </span>
    </>
  );
}
