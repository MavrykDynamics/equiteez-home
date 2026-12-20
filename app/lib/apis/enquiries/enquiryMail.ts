/**
 * The emails an enquiry sends: the visitor's confirmation and the team's
 * alert. Plain HTML with a text copy. No imports, so the tests load it.
 *
 * The visitor's email never repeats anything they typed: the form could
 * otherwise be used to send our email, with someone else's words in it, to
 * any address.
 */

import type { EnquiryKind } from "./enquiry";

export type Mail = { html: string; subject: string; text: string };

const SITE = "https://equiteez.com";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

type Link = { href: string; label: string };

type Confirmation = {
  /** Shown as a button (the booking link). */
  action?: Link;
  lines: string[];
  more: Link[];
  subject: string;
};

const SEE_HOW: Link = { href: `${SITE}/#how`, label: "See how Equiteez works" };
const SAFETY: Link = {
  href: `${SITE}/security`,
  label: "How we keep assets safe",
};

function confirmationFor(kind: EnquiryKind, bookingUrl: string): Confirmation {
  const book: Link = { href: bookingUrl, label: "Pick a time" };
  switch (kind) {
    case "waitlist":
      return {
        lines: [
          "Thanks for joining the Equiteez early access list.",
          "We will email you when the first assets open, with everything you need to get started. There is nothing to do until then.",
        ],
        more: [SEE_HOW, SAFETY],
        subject: "You're on the Equiteez early access list",
      };
    case "notify":
      return {
        lines: [
          "Thanks. We will email you before the asset you picked opens, so you can be first in.",
        ],
        more: [SEE_HOW, SAFETY],
        subject: "We'll let you know before it opens",
      };
    case "affiliate":
      return {
        lines: [
          "Thanks for joining the Equiteez affiliate list.",
          "We will email your link and code the day the program opens.",
        ],
        more: [
          { href: `${SITE}/affiliates#calc`, label: "See what you could earn" },
        ],
        subject: "You're on the Equiteez affiliate list",
      };
    case "investor":
      return {
        action: book,
        lines: [
          "Thanks for getting in touch. Someone from our team will email you within one working day.",
          "If you would like to talk sooner, pick a time for a call below.",
        ],
        more: [SAFETY],
        subject: "Thanks, we'll be in touch",
      };
    case "tokenize":
      return {
        action: book,
        lines: [
          "Thanks for your interest in tokenizing with Equiteez.",
          "If you have not picked a time for your free 30-minute call yet, you can do it below.",
        ],
        more: [{ href: `${SITE}/tokenize`, label: "How tokenizing works" }],
        subject: "Your free call with Equiteez",
      };
    case "contact":
      return {
        lines: [
          "Thanks for your message. The right person on our team will reply to this email shortly.",
        ],
        more: [SEE_HOW],
        subject: "We got your message",
      };
  }
}

const FOOTER =
  "You are getting this email because this address was entered on equiteez.com. If that was not you, you can ignore it.";

function page(body: string, footer: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#0a0a0a">
<div style="max-width:540px;margin:0 auto;padding:32px 16px">
<div style="background:#fff;border-radius:16px;padding:32px">
<p style="margin:0 0 24px;font-size:18px;font-weight:600">Equiteez</p>
${body}
</div>
<p style="margin:16px 8px 0;font-size:12px;line-height:18px;color:#6b6b6b">${escapeHtml(footer)}</p>
</div></body></html>`;
}

/** The visitor's confirmation. */
export function confirmationMail(kind: EnquiryKind, bookingUrl: string): Mail {
  const copy = confirmationFor(kind, bookingUrl);
  const paragraphs = copy.lines
    .map(
      (line) =>
        `<p style="margin:0 0 14px;font-size:15px;line-height:24px">${escapeHtml(line)}</p>`
    )
    .join("");
  const action = copy.action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(copy.action.href)}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;border-radius:999px;padding:13px 24px;font-size:15px">${escapeHtml(copy.action.label)}</a></p>`
    : "";
  const more = copy.more
    .map(
      (link) =>
        `<a href="${escapeHtml(link.href)}" style="color:#1b6252">${escapeHtml(link.label)}</a>`
    )
    .join("<br>");
  const html = page(
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:30px;font-weight:600">${escapeHtml(copy.subject)}</h1>${paragraphs}${action}<p style="margin:16px 0 0;font-size:14px;line-height:22px">${more}</p>`,
    FOOTER
  );
  const text = [
    copy.subject,
    "",
    ...copy.lines,
    ...(copy.action ? ["", `${copy.action.label}: ${copy.action.href}`] : []),
    "",
    ...copy.more.map((link) => `${link.label}: ${link.href}`),
    "",
    FOOTER,
  ].join("\n");
  return { html, subject: copy.subject, text };
}

/** The team's alert: every field the visitor sent, and why it was sent. */
export function teamAlertMail(
  label: string,
  rows: ReadonlyArray<readonly [string, string | undefined]>,
  notes: { boardFailed: boolean; isRepeat: boolean }
): Mail {
  const filled = rows.filter((row): row is readonly [string, string] =>
    Boolean(row[1])
  );
  const who =
    filled.find(([key]) => key === "Name")?.[1] ??
    filled.find(([key]) => key === "Email")?.[1] ??
    "";
  const subject = `${notes.boardFailed ? "NOT ON MONDAY: " : ""}${label} lead: ${who}`;
  const warnings = [
    notes.boardFailed
      ? "Monday could not save this lead. This email is the only copy: please add it to the board by hand."
      : "",
    notes.isRepeat
      ? "This email was already on the board; the new details were added to its row."
      : "",
  ].filter(Boolean);

  const table = filled
    .map(
      ([key, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;vertical-align:top;white-space:nowrap">${escapeHtml(key)}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`
    )
    .join("");
  const html = page(
    `${warnings.map((w) => `<p style="margin:0 0 14px;color:#b3261e">${escapeHtml(w)}</p>`).join("")}<table style="border-collapse:collapse;font-size:14px;line-height:20px">${table}</table>`,
    "Sent by the lead forms on equiteez.com."
  );
  const text = [
    ...warnings,
    ...(warnings.length ? [""] : []),
    ...filled.map(([key, value]) => `${key}: ${value}`),
  ].join("\n");
  return { html, subject, text };
}
