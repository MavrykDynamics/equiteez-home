import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import clsx from "clsx";

import { FieldShell } from "./FieldShell";
import styles from "./RFormControls.module.css";

export type RTextControlProps = {
  className?: string;
  counter?: string;
  error?: string;
  helper?: ReactNode;
  label: string;
  valid?: boolean;
  /**
   * "field" (default): the labelled form field with helper, error and counter.
   * "plain": just the site's base input (`data-slot="input"`, styled by
   * ui-controls.css and page CSS) with a visually hidden label, for inline
   * forms such as the email sign-up. `className` goes on the input.
   */
  variant?: "field" | "plain";
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

export const RTextControl = forwardRef<HTMLInputElement, RTextControlProps>(
  (
    {
      className,
      counter,
      error,
      helper,
      id,
      label,
      valid,
      variant = "field",
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    if (variant === "plain") {
      return (
        <>
          <label className="sr" htmlFor={fieldId}>
            {label}
          </label>
          <input
            ref={ref}
            id={fieldId}
            className={className}
            aria-invalid={error ? true : undefined}
            data-invalid={error ? "" : undefined}
            data-required={rest.required ? "" : undefined}
            data-slot="input"
            {...rest}
          />
        </>
      );
    }

    return (
      <FieldShell
        className={className}
        counter={counter}
        error={error}
        helper={helper}
        htmlFor={fieldId}
        label={label}
      >
        <input
          ref={ref}
          id={fieldId}
          className={clsx(
            styles.input,
            error && styles.invalid,
            !error && valid && styles.valid
          )}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
      </FieldShell>
    );
  }
);
RTextControl.displayName = "RTextControl";
