import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { RTab } from "~/lib/atoms/RTab";
import { useIsomorphicLayoutEffect } from "~/lib/ui/hooks/useMediaQuery";

export type RTabSwitcherItem = {
  disabled?: boolean;
  id: string;
  label: ReactNode;
};

export type RTabSwitcherProps = {
  /** The selected option's id. */
  activeTabId: string;
  ariaLabel: string;
  className?: string;
  id?: string;
  /** Called with the option the user picks. */
  onChange: (id: string) => void;
  tabs: readonly RTabSwitcherItem[];
};

type IndicatorBox = {
  bottom: number;
  height: number;
  left: number;
  right: number;
  top: number;
  width: number;
};

type Direction = "none" | "left" | "right";

const ITEM_SELECTOR = ':scope > [data-slot="segmented-control-item"]';

const sameBox = (a: IndicatorBox | null, b: IndicatorBox) =>
  !!a &&
  a.left === b.left &&
  a.top === b.top &&
  a.width === b.width &&
  a.height === b.height &&
  a.right === b.right &&
  a.bottom === b.bottom;

/**
 * Segmented control: a radio group of RTab options with a sliding indicator,
 * using the design's `data-slot` names (`segmented-control`,
 * `segmented-control-item`, `segmented-control-indicator`). Keyboard: arrows
 * move and select (wrapping), Home and End jump, Enter and Space select.
 *
 * The indicator is placed by measuring the selected option, so it appears
 * once the page has hydrated; until then the selected option shows by its
 * colour.
 */
export function RTabSwitcher({
  activeTabId,
  ariaLabel,
  className,
  id,
  onChange,
  tabs,
}: RTabSwitcherProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<IndicatorBox | null>(null);
  const [direction, setDirection] = useState<Direction>("none");
  const previousIndex = useRef(-1);
  const selectedIndex = tabs.findIndex((tab) => tab.id === activeTabId);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const item = root?.querySelector<HTMLElement>(
      `${ITEM_SELECTOR}[data-checked]`
    );
    if (!root || !item) return;

    const next = {
      bottom: root.clientHeight - item.offsetTop - item.offsetHeight,
      height: item.offsetHeight,
      left: item.offsetLeft,
      right: root.clientWidth - item.offsetLeft - item.offsetWidth,
      top: item.offsetTop,
      width: item.offsetWidth,
    };
    setBox((prev) => (sameBox(prev, next) ? prev : next));
  }, []);

  useIsomorphicLayoutEffect(() => {
    const before = previousIndex.current;
    if (before >= 0 && before !== selectedIndex) {
      setDirection(selectedIndex > before ? "right" : "left");
    }
    previousIndex.current = selectedIndex;
    measure();
  }, [measure, selectedIndex]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [measure]);

  const select = (next: string) => {
    if (next !== activeTabId) onChange(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const enabled = tabs.filter((tab) => !tab.disabled);
    const index = enabled.findIndex((tab) => tab.id === activeTabId);
    const count = enabled.length;
    if (!count) return;

    let target: RTabSwitcherItem | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      target = enabled[(index + 1) % count];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      target = enabled[(index - 1 + count) % count];
    } else if (event.key === "Home") {
      target = enabled[0];
    } else if (event.key === "End") {
      target = enabled[count - 1];
    } else {
      // Enter and Space reach the focused option as a native button click.
      return;
    }
    if (!target) return;

    event.preventDefault();
    select(target.id);
    rootRef.current
      ?.querySelector<HTMLElement>(
        `${ITEM_SELECTOR}[value="${CSS.escape(target.id)}"]`
      )
      ?.focus();
  };

  const indicatorStyle = box
    ? ({
        "--segmented-control-indicator-bottom": `${box.bottom}px`,
        "--segmented-control-indicator-height": `${box.height}px`,
        "--segmented-control-indicator-left": `${box.left}px`,
        "--segmented-control-indicator-right": `${box.right}px`,
        "--segmented-control-indicator-top": `${box.top}px`,
        "--segmented-control-indicator-width": `${box.width}px`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      className={className}
      data-orientation="horizontal"
      data-slot="segmented-control"
      id={id}
      ref={rootRef}
      role="radiogroup"
    >
      <div
        data-activation-direction={direction}
        data-orientation="horizontal"
        data-slot="segmented-control-indicator"
        data-visible={box ? "" : undefined}
        hidden={!box}
        role="presentation"
        style={indicatorStyle}
      />
      {tabs.map((tab) => (
        <RTab
          disabled={tab.disabled}
          id={tab.id}
          isSelected={tab.id === activeTabId}
          key={tab.id}
          label={tab.label}
          onKeyDown={onKeyDown}
          onSelect={select}
        />
      ))}
    </div>
  );
}
