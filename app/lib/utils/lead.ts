/**
 * What every lead form on the site shares (early access sign-up, "Book a free
 * call", the contact popup and the larger-investor popup): the submit, the
 * spam-bot trap and the messages that read the same everywhere.
 */

/** How a submit went. "preview": the form's endpoint is still empty. */
export type LeadResult = "failed" | "ok" | "preview";

/** Name of the hidden "Website" field only spam bots fill in (LeadBotTrap). */
export const BOT_TRAP_FIELD = "website";

export const LEAD_MESSAGES = {
  failed: "Something went wrong. Please try again.",
  invalidEmail: "Enter a full email address, like name@company.com.",
  preview: "Preview build: this form is not connected yet.",
} as const;

/** True when the bot trap was filled in: the form then ignores the submit. */
export const isBotSubmission = (data: FormData) =>
  String(data.get(BOT_TRAP_FIELD) ?? "") !== "";

/**
 * POSTs `body` as JSON to `endpoint`. While the endpoint is empty nothing is
 * sent and the result is "preview"; a network error counts as "failed".
 */
export async function submitLead(
  endpoint: string,
  body: unknown
): Promise<LeadResult> {
  if (!endpoint) return "preview";
  try {
    const response = await fetch(endpoint, {
      body: JSON.stringify(body),
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    return response.ok ? "ok" : "failed";
  } catch {
    return "failed";
  }
}
