/**
 * What a form may send to /api/enquiry, and how it is checked and cleaned
 * before anything leaves the server. Shared by the browser (the kinds and
 * field limits) and the server (the full check). No imports, so the tests
 * load it in plain Node.
 */

/** The forms that send enquiries, and the label each gets on the leads board. */
export const ENQUIRY_KINDS = {
  affiliate: "Affiliate",
  contact: "Contact",
  investor: "Investor",
  notify: "Notify",
  tokenize: "Tokenize",
  waitlist: "Waitlist",
} as const;

export type EnquiryKind = keyof typeof ENQUIRY_KINDS;

/** Kinds that need a person to act: the team hears at once and an owner is set. */
export const NEEDS_FOLLOW_UP: readonly EnquiryKind[] = [
  "contact",
  "investor",
  "tokenize",
];

/** Kinds that also become a call task in the Notion to-do list. */
export const NEEDS_CALL_TASK: readonly EnquiryKind[] = ["investor", "tokenize"];

/** Longest value each field keeps (characters). Also the inputs' maxLength. */
export const FIELD_LIMITS = {
  amount: 60,
  asset: 80,
  assetType: 80,
  email: 254,
  message: 2000,
  name: 120,
  page: 200,
  referrer: 200,
  source: 60,
  topic: 60,
  turnstile: 2048,
  utm: 400,
  website: 200,
} as const;

type Field = keyof typeof FIELD_LIMITS;

/** The largest request body accepted, in bytes (a full contact message fits). */
export const MAX_BODY_BYTES = 16 * 1024;

/** An address with one @, a dot in the domain and no spaces or brackets. */
const EMAIL =
  /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"'.]{2,}$/;

// Control characters (tabs, line breaks and the rest). One-line fields lose
// all of them, so a value can never add a line to an email header.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]+/g;
// eslint-disable-next-line no-control-regex
const CONTROL_BUT_NEWLINE = /[\u0000-\u0009\u000b-\u001f\u007f]+/g;

export type Enquiry = {
  amount?: string;
  asset?: string;
  assetType?: string;
  email: string;
  kind: EnquiryKind;
  message?: string;
  name?: string;
  /** Path of the page the form was on. */
  page?: string;
  /** Referring site of the first visit (after consent). */
  referrer?: string;
  /** Which form or button, e.g. "email-top". */
  source?: string;
  topic?: string;
  /** Bot-check token from the browser, if the check ran. */
  turnstile?: string;
  /** UTM tags of the first visit (after consent). */
  utm?: string;
  /** Hidden trap field: people never see it, bots fill it. */
  website?: string;
};

export type EnquiryCheck =
  | { enquiry: Enquiry; ok: true }
  | { ok: false; reason: "bad-request" | "invalid-email" };

function clean(value: unknown, field: Field): string | undefined {
  if (typeof value !== "string") return undefined;
  const pattern = field === "message" ? CONTROL_BUT_NEWLINE : CONTROL;
  const text = (field === "message" ? value.replace(/\r\n?/g, "\n") : value)
    .replace(pattern, " ")
    .trim()
    .slice(0, FIELD_LIMITS[field]);
  return text || undefined;
}

export const isValidEmail = (email: string) =>
  email.length <= FIELD_LIMITS.email && EMAIL.test(email);

/** Checks and cleans one parsed JSON body. Unknown keys are dropped. */
export function checkEnquiry(body: unknown): EnquiryCheck {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, reason: "bad-request" };
  }
  const input = body as Record<string, unknown>;
  const kind = input.kind;
  if (typeof kind !== "string" || !Object.hasOwn(ENQUIRY_KINDS, kind)) {
    return { ok: false, reason: "bad-request" };
  }
  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!isValidEmail(email)) return { ok: false, reason: "invalid-email" };

  const enquiry: Enquiry = { email, kind: kind as EnquiryKind };
  for (const field of Object.keys(FIELD_LIMITS) as Field[]) {
    if (field === "email") continue;
    const value = clean(input[field], field);
    if (value) enquiry[field] = value;
  }
  return { enquiry, ok: true };
}

/**
 * True when the request came from a page on the same site: its Origin names
 * the host it was sent to. Compared with the Host header rather than the
 * request URL, because Remix's local dev server builds the URL from Origin.
 */
export function isSameSite(request: Request) {
  const origin = request.headers.get("Origin");
  const host = request.headers.get("Host") ?? new URL(request.url).host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host.toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Reads the body as text, stopping as soon as it passes `maxBytes`, so a
 * large or endless upload is never held in memory. Null when too large.
 */
export async function readCappedText(request: Request, maxBytes: number) {
  const declared = Number(request.headers.get("Content-Length") ?? "0");
  if (declared > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

/** The next weekday (Monday to Friday) in Dubai time, as YYYY-MM-DD. */
export function nextWorkingDayInDubai(now = new Date()) {
  const day = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  do day.setUTCDate(day.getUTCDate() + 1);
  while (day.getUTCDay() === 0 || day.getUTCDay() === 6);
  return day.toISOString().slice(0, 10);
}
