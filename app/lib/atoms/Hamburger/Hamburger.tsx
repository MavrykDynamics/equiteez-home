import type { ButtonHTMLAttributes } from "react";

type HamburgerProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-expanded" | "children" | "onClick" | "type"
> & {
  /** Whether the menu it controls is open. */
  checked: boolean;
  setChecked: (checked: boolean) => void;
};

/**
 * Menu button: a `<button>` holding one `<i>` that the caller's CSS draws as
 * the two burger lines (header burger, phone dock menu button).
 */
export const Hamburger = ({
  "aria-label": ariaLabel = "Open menu",
  checked,
  setChecked,
  ...rest
}: HamburgerProps) => (
  <button
    aria-expanded={checked}
    aria-label={ariaLabel}
    onClick={() => setChecked(!checked)}
    type="button"
    {...rest}
  >
    <i />
  </button>
);
