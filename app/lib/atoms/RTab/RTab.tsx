import type { ButtonHTMLAttributes, ReactNode } from "react";

export type RTabProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "id" | "onClick" | "onSelect" | "role" | "value"
> & {
  /** The option's value (not a DOM id). */
  id: string;
  isSelected?: boolean;
  label: ReactNode;
  onSelect: (id: string) => void;
};

/**
 * One option of RTabSwitcher's segmented control: a `role="radio"` button
 * with `data-slot="segmented-control-item"`. The selected one has
 * `aria-checked="true"` and `data-checked`, and is the only one in the tab
 * order (the group handles arrow keys). Disabled options stay focusable but
 * do nothing (`aria-disabled`).
 */
export function RTab({
  disabled = false,
  id,
  isSelected = false,
  label,
  onSelect,
  ...props
}: RTabProps) {
  return (
    <button
      aria-checked={isSelected}
      aria-disabled={disabled || undefined}
      data-checked={isSelected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-slot="segmented-control-item"
      data-unchecked={isSelected ? undefined : ""}
      onClick={() => !disabled && onSelect(id)}
      role="radio"
      tabIndex={isSelected ? 0 : -1}
      type="button"
      value={id}
      {...props}
    >
      {label}
    </button>
  );
}
