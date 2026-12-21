import type { ReactNode } from "react";
import clsx from "clsx";

import styles from "./RSteadyText.module.css";

export type RSteadyTextProps = {
  /** The text shown now. */
  children: ReactNode;
  /** Every version this text can take; the box keeps the size of the largest. */
  versions: readonly ReactNode[];
  className?: string;
};

/**
 * Text that changes (a sentence per asset, a label per option) without moving
 * what sits below or beside it. The other versions are laid out invisibly in
 * the same spot, so the box is always as big as the longest one, at every
 * screen width, with no measuring in script. The copies carry
 * data-steady-ghost so text checks can leave them out.
 */
export function RSteadyText({
  children,
  versions,
  className,
}: RSteadyTextProps) {
  return (
    <span className={clsx(styles.steady, className)}>
      <span>{children}</span>
      {versions.map((version, i) => (
        <span
          aria-hidden="true"
          className={styles.ghost}
          data-steady-ghost=""
          key={i}
        >
          {version}
        </span>
      ))}
    </span>
  );
}
