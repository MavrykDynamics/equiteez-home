import type { ReactNode } from "react";

export type RSwitchProps = {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  checked: boolean;
  /** Optional visible label; the switch and text are wrapped in a `<label>`. */
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  id?: string;
  /** Class of the wrapping `<label>` when `children` is given (e.g. "sw"). */
  labelClassName?: string;
  /** Called with the new state when the user toggles it. */
  onCheckedChange: (checked: boolean) => void;
};

/**
 * Controlled on/off switch: a `<button role="switch">` with
 * `data-slot="switch"` and a `data-slot="switch-thumb"` thumb, styled by the
 * design's switch rules. Enter and Space toggle (native button); with
 * `children`, clicking the label text toggles it too.
 */
export function RSwitch({
  checked,
  children,
  className,
  disabled = false,
  id,
  labelClassName,
  onCheckedChange,
  ...aria
}: RSwitchProps) {
  const state = checked ? { "data-checked": "" } : { "data-unchecked": "" };

  const control = (
    <button
      {...aria}
      {...state}
      aria-checked={checked}
      className={className}
      data-disabled={disabled ? "" : undefined}
      data-slot="switch"
      disabled={disabled}
      id={id}
      onClick={() => onCheckedChange(!checked)}
      role="switch"
      type="button"
    >
      <span {...state} data-slot="switch-thumb" />
    </button>
  );

  if (children === undefined) return control;

  return (
    // The button inside is the labelled control, so clicking the text toggles it.
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label className={labelClassName}>
      {control}
      {children}
    </label>
  );
}
