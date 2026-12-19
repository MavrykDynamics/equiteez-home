import {
  createContext,
  useContext,
  useId,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

type ExpanderContextType = {
  isOpen: (value: string) => boolean;
  onTriggerKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  toggle: (value: string) => void;
};

const ExpanderContext = createContext<ExpanderContextType | null>(null);

const TRIGGER_SELECTOR = '[data-slot="accordion-trigger"]:not([disabled])';

export type CustomExpanderProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  /** Let several items be open at once. Default: one at a time. */
  multiple?: boolean;
  /** Called with the open items after the user opens or closes one. */
  onChange: (value: string[]) => void;
  /** The open items' values. */
  value: string[];
};

/**
 * Accordion: a group of CustomExpanderItem, with the design's `data-slot`
 * names (accordion > accordion-item > accordion-header > accordion-trigger,
 * then accordion-panel), so `[data-slot=...]` styles apply. Controlled: the
 * parent owns the open items, so a server render with none open never flashes
 * answers open. Native buttons give Enter and Space; Arrow up/down, Home and
 * End move between triggers. An open trigger has `aria-expanded="true"`.
 */
export function CustomExpander({
  children,
  className,
  id,
  multiple = false,
  onChange,
  value,
}: CustomExpanderProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const context = useMemo<ExpanderContextType>(
    () => ({
      isOpen: (item) => value.includes(item),
      onTriggerKeyDown: (event) => {
        const root = rootRef.current;
        if (!root) return;

        const triggers = Array.from(
          root.querySelectorAll<HTMLButtonElement>(TRIGGER_SELECTOR)
        ).filter(
          (trigger) => trigger.closest('[data-slot="accordion"]') === root
        );
        const index = triggers.indexOf(event.currentTarget);
        const last = triggers.length - 1;
        const nextIndex =
          event.key === "ArrowDown"
            ? Math.min(last, index + 1)
            : event.key === "ArrowUp"
              ? Math.max(0, index - 1)
              : event.key === "Home"
                ? 0
                : event.key === "End"
                  ? last
                  : -1;
        if (nextIndex < 0) return;

        event.preventDefault();
        triggers[nextIndex]?.focus();
      },
      toggle: (item) =>
        onChange(
          value.includes(item)
            ? value.filter((openItem) => openItem !== item)
            : multiple
              ? [...value, item]
              : [item]
        ),
    }),
    [multiple, onChange, value]
  );

  return (
    <ExpanderContext.Provider value={context}>
      <div
        className={className}
        data-orientation="vertical"
        data-slot="accordion"
        id={id}
        ref={rootRef}
      >
        {children}
      </div>
    </ExpanderContext.Provider>
  );
}

export type CustomExpanderItemProps = {
  /** The panel content. */
  children: ReactNode;
  /** Heading level wrapping the trigger. Default 4, as in the design's FAQ. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The trigger's label. */
  trigger: ReactNode;
  /** Unique within its CustomExpander. */
  value: string;
};

const HEADING_RESET = { font: "inherit", letterSpacing: 0, margin: 0 };

export function CustomExpanderItem({
  children,
  headingLevel = 4,
  trigger,
  value,
}: CustomExpanderItemProps) {
  const context = useContext(ExpanderContext);
  const baseId = useId();

  if (!context) {
    throw new Error("CustomExpanderItem must be used inside CustomExpander.");
  }

  const isOpen = context.isOpen(value);
  const state = isOpen ? { "data-open": "" } : { "data-closed": "" };
  const triggerId = `${baseId}trigger`;
  const panelId = `${baseId}panel`;
  const Heading = `h${headingLevel}` as const;

  return (
    <div {...state} data-slot="accordion-item">
      <Heading {...state} data-slot="accordion-header" style={HEADING_RESET}>
        <button
          {...state}
          aria-controls={panelId}
          aria-expanded={isOpen}
          data-slot="accordion-trigger"
          id={triggerId}
          onClick={() => context.toggle(value)}
          onKeyDown={context.onTriggerKeyDown}
          type="button"
        >
          {trigger}
        </button>
      </Heading>
      <div
        {...state}
        aria-labelledby={triggerId}
        data-slot="accordion-panel"
        hidden={!isOpen}
        id={panelId}
        role="region"
      >
        {children}
      </div>
    </div>
  );
}
