import clsx from "clsx";
import { useRef, useState, type CSSProperties, type FormEvent } from "react";

import { EARLY_ACCESS_ENDPOINT } from "~/consts/links";
import { RTextControl } from "~/lib/molecules/RFormControls";
import { useHydrated } from "~/lib/ui/hooks/useHydrated";
import { EMAIL_PATTERN } from "~/lib/utils/email";
import { rememberSignup } from "~/lib/utils/signupMemory";

const ERROR_COLOR = "#ffb4a8";

export const SIGNUP_MESSAGES = {
  failed: "That didn't go through. Please try again.",
  invalid: "Enter a full email address, like name@company.com.",
  preview:
    "Preview build: this form is not connected to the early access list yet.",
  success: "You're on the list. We'll email you when the first assets open.",
} as const;

export type REmailSignupProps = {
  /** Extra class on the `<form class="signup">`. */
  className?: string;
  /** Endpoint override (tests, previews). Defaults to EARLY_ACCESS_ENDPOINT. */
  endpoint?: string;
  /** Unique id of the email field, e.g. "email-top", "email-end", "email-pop". */
  inputId: string;
  placeholder?: string;
  /**
   * Called after the endpoint accepted the address (never in preview mode),
   * e.g. the sign-up popup switching to its "You're on the list" screen.
   */
  onSuccess?: (email: string) => void;
  /** Inline style on the form, e.g. `{ marginTop: 22 }` as on the inner pages. */
  style?: CSSProperties;
  /** Class of the submit button: "pill light" on dark sections, "pill" on light. */
  submitClassName?: string;
  submitLabel?: string;
};

/** Only an invalid address is shown in the error colour, as in the design. */
type Message = { isInvalid: boolean; text: string };

/**
 * Early access sign-up (`form.signup[data-signup]` + `p.signup-msg`, styles
 * in app/styles/index.css). Validates the address in the browser; while
 * EARLY_ACCESS_ENDPOINT is empty it only shows the preview line, otherwise it
 * POSTs `{ email }` as JSON and shows success or failure. A success is
 * remembered (`eqz_signed`), which stops the exit popup and the dock's
 * sign-up button. `method="post"` and no `action`: without JavaScript the
 * address never ends up in a URL or goes to a third party, and the button
 * stays disabled until the page has hydrated.
 */
export function REmailSignup({
  className,
  endpoint = EARLY_ACCESS_ENDPOINT,
  inputId,
  onSuccess,
  placeholder = "Enter your email",
  style,
  submitClassName = "pill light",
  submitLabel = "Get early access",
}: REmailSignupProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const isHydrated = useHydrated();
  const messageId = `${inputId}-msg`;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = inputRef.current?.value.trim() ?? "";

    if (!EMAIL_PATTERN.test(email)) {
      setMessage({ isInvalid: true, text: SIGNUP_MESSAGES.invalid });
      inputRef.current?.focus();
      return;
    }
    if (!endpoint) {
      setMessage({ isInvalid: false, text: SIGNUP_MESSAGES.preview });
      return;
    }

    try {
      const response = await fetch(endpoint, {
        body: JSON.stringify({ email }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      setMessage({
        isInvalid: false,
        text: response.ok ? SIGNUP_MESSAGES.success : SIGNUP_MESSAGES.failed,
      });
      if (response.ok) {
        formRef.current?.reset();
        rememberSignup();
        onSuccess?.(email);
      }
    } catch {
      setMessage({ isInvalid: false, text: SIGNUP_MESSAGES.failed });
    }
  };

  return (
    <>
      <form
        className={clsx("signup", className)}
        data-signup=""
        method="post"
        onSubmit={onSubmit}
        ref={formRef}
        style={style}
      >
        <RTextControl
          aria-describedby={messageId}
          aria-invalid={message?.isInvalid || undefined}
          autoComplete="email"
          id={inputId}
          label="Email"
          name="email"
          placeholder={placeholder}
          ref={inputRef}
          required
          type="email"
          variant="plain"
        />
        <button
          className={submitClassName}
          disabled={!isHydrated}
          type="submit"
        >
          {submitLabel}
        </button>
      </form>
      <p
        className="signup-msg"
        id={messageId}
        role="status"
        style={message?.isInvalid ? { color: ERROR_COLOR } : undefined}
      >
        {message?.text}
      </p>
    </>
  );
}
