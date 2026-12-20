import clsx from "clsx";
import { useState, type FormEvent } from "react";

import { BOOK_ENDPOINT } from "~/consts/links";
import { LeadBotTrap } from "~/lib/molecules/RFormControls";
import { useHydrated } from "~/lib/ui/hooks/useHydrated";
import { EMAIL_PATTERN } from "~/lib/utils/email";
import { isBotSubmission, submitLead } from "~/lib/utils/lead";

const ASSET_TYPES = [
  "Real estate",
  "Hotels and hospitality",
  "Private credit and loans",
  "Bonds and notes",
  "Pre-IPO or private shares",
  "Funds and REITs",
  "Gold and precious metals",
  "Whisky and spirits",
  "Energy and infrastructure",
  "Sports and entertainment",
  "Art, collectibles and luxury",
  "Royalties and IP",
  "Carbon credits",
  "Other",
] as const;

const VALUES = [
  "Under $5M",
  "$5M to $25M",
  "$25M to $100M",
  "Over $100M",
] as const;

const MESSAGES = {
  email: "Enter a full work email, like name@company.com.",
  failed:
    "That did not go through. Email info@mavryk.io and we will set it up.",
  initial: "You pick a time on the next step.",
  name: "Enter your name.",
  preview:
    "Preview build: this form is not connected to the booking calendar yet.",
  success: "Thanks. Pick a time on the next step.",
} as const;

type Field = "email" | "name";
type Note = { kind?: "err" | "ok"; text: string };

/**
 * "Book a free call" (`#book`). Checks name and email in the browser. While
 * BOOK_ENDPOINT is empty it only shows the preview line; otherwise it POSTs
 * the fields as JSON. `method="post"` and no `action`: without JavaScript
 * nothing goes into a URL or to a third party, and the button stays disabled
 * until the page has hydrated. The hidden "Website" field (LeadBotTrap)
 * catches bots (a filled one is ignored).
 */
export function BookForm() {
  const [invalid, setInvalid] = useState<Partial<Record<Field, boolean>>>({});
  const [note, setNote] = useState<Note>({ text: MESSAGES.initial });
  const [isSending, setIsSending] = useState(false);
  const isHydrated = useHydrated();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (isBotSubmission(data)) return;

    const value = (field: Field) => String(data.get(field) ?? "").trim();
    const nameOk = !!value("name");
    const emailOk = EMAIL_PATTERN.test(value("email"));
    setInvalid({ email: !emailOk, name: !nameOk });

    const bad: Field | null = !nameOk ? "name" : !emailOk ? "email" : null;
    if (bad) {
      setNote({ kind: "err", text: MESSAGES[bad] });
      form.querySelector<HTMLInputElement>(`[name="${bad}"]`)?.focus();
      return;
    }
    setIsSending(true);
    const result = await submitLead(BOOK_ENDPOINT, Object.fromEntries(data));
    setIsSending(false);
    setNote(
      result === "failed"
        ? { kind: "err", text: MESSAGES.failed }
        : {
            kind: "ok",
            text: result === "ok" ? MESSAGES.success : MESSAGES.preview,
          }
    );
  };

  /**
   * Clears a field's red outline once edited; the error then names the field
   * still marked, or goes back to the first line once none is left.
   */
  const clearInvalid = (field: Field) => {
    if (invalid[field] === undefined) return;
    const next = { ...invalid, [field]: undefined };
    setInvalid(next);
    if (note.kind !== "err") return;
    const left = next.name ? "name" : next.email ? "email" : null;
    setNote(
      left ? { kind: "err", text: MESSAGES[left] } : { text: MESSAGES.initial }
    );
  };

  return (
    <form
      className="book"
      data-book=""
      id="book"
      method="post"
      noValidate
      onSubmit={onSubmit}
    >
      <div className="bh">
        <h2>Book a free call</h2>
        <p>30 minutes with our team. No cost and no commitment.</p>
      </div>
      <div className="bf">
        <label className="fl">
          <span>Your name</span>
          <input
            aria-describedby="book-note"
            aria-invalid={invalid.name}
            autoComplete="name"
            name="name"
            onInput={() => clearInvalid("name")}
            placeholder="Full name"
            required
          />
        </label>
        <label className="fl">
          <span>Work email</span>
          <input
            aria-describedby="book-note"
            aria-invalid={invalid.email}
            autoComplete="email"
            name="email"
            onInput={() => clearInvalid("email")}
            placeholder="name@company.com"
            required
            type="email"
          />
        </label>
        <div className="two">
          <label className="fl">
            <span>Asset type</span>
            <select defaultValue="Real estate" name="type">
              {ASSET_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className="fl">
            <span>Approximate value</span>
            <select defaultValue="$5M to $25M" name="value">
              {VALUES.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
        <LeadBotTrap />
        <button
          className="pill"
          disabled={!isHydrated || isSending}
          type="submit"
        >
          Book a free call
        </button>
        <p className={clsx("bnote", note.kind)} id="book-note" role="status">
          {note.text}
        </p>
      </div>
    </form>
  );
}
