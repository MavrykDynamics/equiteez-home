/**
 * Handles one form post to /api/enquiry. SERVER ONLY.
 *
 * Checks, in order: the post comes from our own site, the body is small,
 * the fields are valid, the hidden trap field is empty, and the visitor
 * passed Cloudflare's bot check (Turnstile). Then the lead goes to the
 * "Website Leads" board on Monday, the team and the visitor get an email,
 * and leads that need a person get a Monday alert and, for calls, a task in
 * the Notion to-do list.
 *
 * A lead is never lost: if Monday fails, the team email is the copy, and
 * the visitor is told to try again only if that email fails too.
 *
 * Every key and internal id (board, people, Notion list) is a Cloudflare
 * secret; nothing here or in wrangler.toml names them.
 */

import { EQUITEEZ_BOOKING_URL } from "~/consts/links";
import { notifyPerson, saveLead } from "~/lib/apis/monday/websiteLeads.server";
import { readReferralCookie } from "~/lib/utils/referral";
import { isProductionHost } from "~/lib/utils/sitePages";

import {
  checkEnquiry,
  ENQUIRY_KINDS,
  isSameSite,
  MAX_BODY_BYTES,
  NEEDS_CALL_TASK,
  NEEDS_FOLLOW_UP,
  nextWorkingDayInDubai,
  readCappedText,
  type Enquiry,
} from "./enquiry";
import { confirmationMail, teamAlertMail, type Mail } from "./enquiryMail";

/** The settings this reads. Plain ones are in wrangler.toml; the rest are secrets. */
export type EnquiryEnv = {
  /** Booking page; defaults to EQUITEEZ_BOOKING_URL. */
  CALENDLY_URL?: string;
  EMAIL_API_KEY?: string;
  EMAIL_FROM?: string;
  LEADS_TO?: string;
  /** Monday person id(s) set as Owner on leads that need a person. */
  MONDAY_ACTION_OWNER?: string;
  MONDAY_API_TOKEN?: string;
  MONDAY_BOARD_LEADS?: string;
  /** Monday person id who gets the bell for leads that need a person. */
  MONDAY_NOTIFY_USER?: string;
  NOTION_API_KEY?: string;
  NOTION_TODO_SOURCE?: string;
  TURNSTILE_SECRET?: string;
};

/** What the browser is told. "preview": nothing is set up to receive leads. */
export type EnquiryStatus =
  | "already"
  | "invalid-email"
  | "preview"
  | "retry"
  | "saved";

export type EnquiryResult = { httpStatus: number; status: EnquiryStatus };

type Context = {
  country?: string;
  env: EnquiryEnv;
  request: Request;
  waitUntil: (work: Promise<unknown>) => void;
};

const TIMEOUT_MS = 8000;

/** Logs a failure without any email address in it. */
function logFailure(step: string, error: unknown) {
  const text = error instanceof Error ? error.message : String(error);
  console.error(
    `[enquiry] ${step}: ${text.replace(/\S+@\S+/g, "[email]").slice(0, 200)}`
  );
}

const reply = (status: EnquiryStatus, httpStatus: number): EnquiryResult => ({
  httpStatus,
  status,
});

/* ---------- outside services ---------- */

async function passesBotCheck(
  secret: string,
  token: string,
  request: Request,
  isLive: boolean
) {
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) form.append("remoteip", ip);
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { body: form, method: "POST", signal: AbortSignal.timeout(TIMEOUT_MS) }
  );
  const result = (await response.json().catch(() => null)) as {
    hostname?: string;
    success?: boolean;
  } | null;
  // On the live site the token must also have been made on this site.
  // (Cloudflare's test keys, used locally, report a placeholder host.)
  return (
    result?.success === true &&
    (!isLive || result.hostname === new URL(request.url).hostname)
  );
}

async function sendMail(
  env: EnquiryEnv,
  to: string,
  replyTo: string,
  mail: Mail
) {
  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      html: mail.html,
      reply_to: replyTo,
      subject: mail.subject,
      text: mail.text,
      to: [to],
    }),
    headers: {
      Authorization: `Bearer ${env.EMAIL_API_KEY}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}`);
}

async function addCallTask(
  env: EnquiryEnv,
  title: string,
  lines: readonly string[]
) {
  const paragraph = (text: string) => ({
    paragraph: { rich_text: [{ text: { content: text.slice(0, 1800) } }] },
    type: "paragraph",
  });
  const response = await fetch("https://api.notion.com/v1/pages", {
    body: JSON.stringify({
      children: lines.map(paragraph),
      parent: {
        data_source_id: env.NOTION_TODO_SOURCE,
        type: "data_source_id",
      },
      properties: {
        "Due Date": { date: { start: nextWorkingDayInDubai() } },
        Name: { title: [{ text: { content: title.slice(0, 200) } }] },
        Priority: { select: { name: "High 🔥" } },
        Status: { select: { name: "To Do" } },
      },
    }),
    headers: {
      Authorization: `Bearer ${env.NOTION_API_KEY}`,
      "Content-Type": "application/json",
      // The version that can add to a list by its data source id.
      "Notion-Version": "2025-09-03",
    },
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Notion ${response.status}`);
}

/* ---------- the flow ---------- */

/** The lead's details as labelled lines, for the team email and the task. */
function detailRows(
  lead: Enquiry,
  country: string | undefined,
  ref: string | null
) {
  return [
    ["Type", ENQUIRY_KINDS[lead.kind]],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Amount", lead.amount],
    ["Asset type", lead.assetType],
    ["Asset", lead.asset],
    ["Topic", lead.topic],
    ["Message", lead.message],
    ["Country", country],
    ["Page", lead.page],
    ["Form", lead.source],
    ["UTM", lead.utm],
    ["Referrer", lead.referrer],
    ["Ref code", ref ?? undefined],
  ] as const;
}

export async function sendEnquiry({
  country,
  env,
  request,
  waitUntil,
}: Context): Promise<EnquiryResult> {
  if (!isSameSite(request)) return reply("retry", 403);

  const raw = await readCappedText(request, MAX_BODY_BYTES);
  if (raw === null) return reply("retry", 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply("retry", 400);
  }
  const check = checkEnquiry(body);
  if (!check.ok) {
    return check.reason === "invalid-email"
      ? reply("invalid-email", 400)
      : reply("retry", 400);
  }
  const lead = check.enquiry;

  // A bot filled the hidden field: look like it worked, keep nothing.
  if (lead.website) return reply("saved", 200);

  const hasBoard = Boolean(env.MONDAY_API_TOKEN && env.MONDAY_BOARD_LEADS);
  const hasMail = Boolean(env.EMAIL_API_KEY && env.EMAIL_FROM && env.LEADS_TO);
  // Local dev with no settings: the forms show their preview line.
  if (!hasBoard && !hasMail) return reply("preview", 200);

  // The bot check is required on the live site, even if its key went
  // missing (then every post fails and the log says why). Elsewhere it runs
  // whenever its key is set.
  const isLive = isProductionHost(new URL(request.url).hostname);
  if (isLive || env.TURNSTILE_SECRET) {
    if (!env.TURNSTILE_SECRET) {
      logFailure("bot check", "TURNSTILE_SECRET is not set");
      return reply("retry", 503);
    }
    const passed = lead.turnstile
      ? await passesBotCheck(
          env.TURNSTILE_SECRET,
          lead.turnstile,
          request,
          isLive
        ).catch((error) => {
          logFailure("bot check", error);
          return false;
        })
      : false;
    if (!passed) return reply("retry", 403);
  }

  const label = ENQUIRY_KINDS[lead.kind];
  const needsPerson = NEEDS_FOLLOW_UP.includes(lead.kind);
  const ref = readReferralCookie(request.headers.get("Cookie") ?? "");
  const countryCode = country?.toUpperCase();

  // 1. Save to Monday.
  let saved: { id: string; isRepeat: boolean } | null = null;
  if (hasBoard) {
    try {
      saved = await saveLead(
        { boardId: env.MONDAY_BOARD_LEADS!, token: env.MONDAY_API_TOKEN! },
        {
          amount: lead.amount,
          asset: lead.asset,
          "asset type": lead.assetType,
          button: lead.source,
          country: countryCode,
          email: lead.email,
          message: lead.message,
          name: lead.name,
          owner: needsPerson ? env.MONDAY_ACTION_OWNER : undefined,
          page: lead.page,
          "ref code": ref ?? undefined,
          referrer: lead.referrer,
          topic: lead.topic,
          type: label,
          utm: lead.utm,
        }
      );
    } catch (error) {
      logFailure("monday", error);
    }
  }
  const isRepeat = saved?.isRepeat ?? false;
  const rows = detailRows(lead, countryCode, ref);

  // 2. The team email. When Monday failed it is the only copy, so wait for it.
  const alertTeam = () =>
    sendMail(
      env,
      env.LEADS_TO!,
      lead.email,
      teamAlertMail(label, rows, { boardFailed: !saved, isRepeat })
    );
  if (!saved) {
    try {
      if (!hasMail) throw new Error("email is not set up");
      await alertTeam();
    } catch (error) {
      logFailure("fallback email", error);
      return reply("retry", 503);
    }
  } else if (needsPerson && hasMail) {
    waitUntil(alertTeam().catch((error) => logFailure("team email", error)));
  }

  // 3. The visitor's confirmation: once per sign-up, every time for requests.
  if (hasMail && (!isRepeat || needsPerson)) {
    const bookingUrl = env.CALENDLY_URL?.trim() || EQUITEEZ_BOOKING_URL;
    waitUntil(
      sendMail(
        env,
        lead.email,
        env.LEADS_TO!,
        confirmationMail(lead.kind, bookingUrl)
      ).catch((error) => logFailure("confirmation email", error))
    );
  }

  // 4. Follow-ups, after the reply. The lead is already saved or emailed.
  const who = lead.name || lead.email;
  const notifyUser = env.MONDAY_NOTIFY_USER?.trim();
  if (needsPerson && saved && notifyUser) {
    waitUntil(
      notifyPerson(
        { boardId: env.MONDAY_BOARD_LEADS!, token: env.MONDAY_API_TOKEN! },
        notifyUser,
        saved.id,
        `${isRepeat ? "Returning" : "New"} website lead (${label}): ${who}`
      ).catch((error) => logFailure("monday alert", error))
    );
  }
  if (
    NEEDS_CALL_TASK.includes(lead.kind) &&
    env.NOTION_API_KEY &&
    env.NOTION_TODO_SOURCE
  ) {
    const detail = [lead.assetType, lead.amount].filter(Boolean).join(", ");
    const title = `${lead.kind === "investor" ? "Call investor" : "Call asset owner"}: ${who}${detail ? ` (${detail})` : ""}`;
    const lines = rows
      .filter(([key, value]) => value && key !== "Type")
      .map(([key, value]) => `${key}: ${value}`);
    if (isRepeat) lines.push("They had already asked before.");
    if (!saved) lines.push("Not on Monday: saving it there failed.");
    waitUntil(
      addCallTask(env, title, lines).catch((error) =>
        logFailure("notion task", error)
      )
    );
  }

  return isRepeat ? reply("already", 200) : reply("saved", 200);
}
