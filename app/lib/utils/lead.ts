/**
 * What every lead form on the site shares (early access sign-up, "Book a free
 * call", the contact popup and the larger-investor popup): the submit, the
 * spam-bot trap and the messages that read the same everywhere.
 */

import { ENQUIRY_ENDPOINT } from "~/consts/links";
import type { EnquiryKind } from "~/lib/apis/enquiries/enquiry";

import { LANDING_KEY } from "./referral";

/**
 * How a submit went. "preview": the server has nothing set up to receive
 * leads (local dev). "invalid": the server refused the email address.
 */
export type LeadResult = "failed" | "invalid" | "ok" | "preview";

/** Name of the hidden "Website" field only spam bots fill in (LeadBotTrap). */
export const BOT_TRAP_FIELD = "website";

export const LEAD_MESSAGES = {
  failed: "Something went wrong. Please try again.",
  invalid: "Enter a full email address, like name@company.com.",
  invalidEmail: "Enter a full email address, like name@company.com.",
  preview: "Preview build: this form is not connected yet.",
} as const;

/** Shown on the submit button while a form is sending. */
export const SENDING_LABEL = "Sending…";

/** The submit button's label while sending, or while the bot check waits for a click. */
export const sendingLabel = (isAsking: boolean) =>
  isAsking ? "Confirm below" : SENDING_LABEL;

/** True when the bot trap was filled in: the form then ignores the submit. */
export const isBotSubmission = (data: FormData) =>
  String(data.get(BOT_TRAP_FIELD) ?? "") !== "";

/** The first visit's UTM tags and referring site, if the visitor allowed keeping them. */
function readLanding(): { referrer?: string; utm?: string } {
  try {
    const stored = sessionStorage.getItem(LANDING_KEY);
    const landing = stored
      ? (JSON.parse(stored) as Record<string, unknown>)
      : {};
    return {
      referrer:
        typeof landing.referrer === "string" ? landing.referrer : undefined,
      utm: typeof landing.utm === "string" ? landing.utm : undefined,
    };
  } catch {
    return {};
  }
}

export type LeadSubmit = {
  /** The form's own fields (email, name, message...). */
  fields: Record<string, string | undefined>;
  kind: EnquiryKind;
  /** Which form on the page, for the leads board (e.g. "email-top"). */
  source: string;
  /** Bot-check token from useBotCheck, if the check ran. */
  turnstile?: string;
};

/**
 * POSTs one lead to the site's enquiry endpoint, with the page it came from
 * and (after consent) the campaign it arrived with. The referral code goes
 * in its cookie. A network error counts as "failed".
 */
export async function submitLead({
  fields,
  kind,
  source,
  turnstile,
}: LeadSubmit): Promise<LeadResult> {
  try {
    const response = await fetch(ENQUIRY_ENDPOINT, {
      body: JSON.stringify({
        ...readLanding(),
        ...fields,
        kind,
        page: location.pathname,
        source,
        turnstile,
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    const { status } = (await response.json().catch(() => ({}))) as {
      status?: string;
    };
    if (status === "saved" || status === "already") return "ok";
    if (status === "preview") return "preview";
    if (status === "invalid-email") return "invalid";
    return "failed";
  } catch {
    return "failed";
  }
}
