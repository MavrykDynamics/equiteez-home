import clsx from "clsx";
import { useRef, useState, type FormEvent } from "react";

import { LeadBotTrap, RTextControl } from "~/lib/molecules/RFormControls";
import { FIELD_LIMITS } from "~/lib/apis/enquiries/enquiry";
import { useBotCheck } from "~/lib/ui/hooks/useBotCheck";
import { useHydrated } from "~/lib/ui/hooks/useHydrated";
import { EMAIL_PATTERN } from "~/lib/utils/email";
import {
  isBotSubmission,
  LEAD_MESSAGES,
  sendingLabel,
  submitLead,
} from "~/lib/utils/lead";
import { rememberSignup } from "~/lib/utils/signupMemory";

const ERROR_COLOR = "#ffb4a8";

export const SIGNUP_MESSAGES = {
  failed: "That didn't go through. Please try again.",
  invalid: LEAD_MESSAGES.invalidEmail,
  preview:
    "Preview build: this form is not connected to the early access list yet.",
  success: "You're on the list. We'll email you when the first assets open.",
} as const;

/** The success line for each list. */
const SUCCESS_BY_KIND = {
  affiliate:
    "You're on the affiliate list. We'll email your link the day the program opens.",
  notify: "You're signed up. We'll email you before it opens.",
  waitlist: SIGNUP_MESSAGES.success,
} as const;

/** The line shown after a submit, by how it went. */
const RESULT_MESSAGES = {
  failed: SIGNUP_MESSAGES.failed,
  invalid: SIGNUP_MESSAGES.invalid,
  ok: SIGNUP_MESSAGES.success,
  preview: SIGNUP_MESSAGES.preview,
} as const;

export type REmailSignupProps = {
  /** Extra class on the `<form class="signup">`. */
  className?: string;
  /** The asset a "Notify me" sign-up is for. */
  asset?: string;
  /** Unique id of the email field, e.g. "email-top", "email-end", "email-pop". */
  inputId: string;
  /** Which list: early access (default), an asset's "Notify me", or affiliates. */
  kind?: "affiliate" | "notify" | "waitlist";
  placeholder?: string;
  /**
   * Called after the endpoint accepted the address (never in preview mode),
   * e.g. the sign-up popup switching to its "You're on the list" screen.
   */
  onSuccess?: (email: string) => void;
  /** Class of the submit button: "pill light" on dark sections, "pill" on light. */
  submitClassName?: string;
  submitLabel?: string;
};

/** Only an invalid address is shown in the error colour, as in the design. */
type Message = { isInvalid: boolean; text: string };

/**
 * Early access sign-up (`form.signup[data-signup]` + `p.signup-msg`, styles
 * in app/styles/index.css). Validates the address in the browser, runs the
 * bot check and sends the lead (submitLead); with nothing set up on the
 * server (local dev) it shows the preview line. A success is
 * remembered (`eqz_signed`), which stops the exit popup and the dock's
 * sign-up button. `method="post"` and no `action`: without JavaScript the
 * address never ends up in a URL or goes to a third party, and the button
 * stays disabled until the page has hydrated.
 */
export function REmailSignup({
  className,
  asset,
  inputId,
  kind = "waitlist",
  onSuccess,
  placeholder = "Enter your email",
  submitClassName = "pill light",
  submitLabel = "Get early access",
}: REmailSignupProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [isSending, setIsSending] = useState(false);
  const isHydrated = useHydrated();
  const bot = useBotCheck();
  const messageId = `${inputId}-msg`;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const data = new FormData(event.currentTarget);
    if (isBotSubmission(data)) return;
    const email = String(data.get("email") ?? "").trim();

    if (!EMAIL_PATTERN.test(email)) {
      setMessage({ isInvalid: true, text: SIGNUP_MESSAGES.invalid });
      inputRef.current?.focus();
      return;
    }

    setIsSending(true);
    const turnstile = await bot.getToken();
    const result = await submitLead({
      fields: { asset, email },
      kind,
      source: inputId,
      turnstile,
    });
    bot.reset();
    setIsSending(false);
    setMessage({
      isInvalid: result === "invalid",
      text: result === "ok" ? SUCCESS_BY_KIND[kind] : RESULT_MESSAGES[result],
    });
    if (result === "ok") {
      formRef.current?.reset();
      rememberSignup();
      onSuccess?.(email);
    }
  };

  return (
    <>
      <form
        className={clsx("signup", className)}
        data-signup=""
        method="post"
        noValidate
        onFocus={bot.onFormFocus}
        onSubmit={onSubmit}
        ref={formRef}
      >
        <RTextControl
          aria-describedby={messageId}
          aria-invalid={message?.isInvalid || undefined}
          autoComplete="email"
          id={inputId}
          label="Email"
          maxLength={FIELD_LIMITS.email}
          name="email"
          onInput={() => {
            if (message?.isInvalid) setMessage(null);
          }}
          placeholder={placeholder}
          ref={inputRef}
          required
          type="email"
          variant="plain"
        />
        <LeadBotTrap />
        <button
          className={submitClassName}
          disabled={!isHydrated || isSending}
          type="submit"
        >
          {isSending ? sendingLabel(bot.isAsking) : submitLabel}
        </button>
      </form>
      <div className="botcheck" ref={bot.slotRef} />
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
