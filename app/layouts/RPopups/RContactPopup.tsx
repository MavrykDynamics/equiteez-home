import { useId, useState, type FormEvent } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import {
  EQUITEEZ_DOCS_URL,
  EQUITEEZ_LINKEDIN_URL,
  EQUITEEZ_X_URL,
} from "~/consts/links";
import { FIELD_LIMITS } from "~/lib/apis/enquiries/enquiry";
import { LeadBotTrap } from "~/lib/molecules/RFormControls";
import CustomPopup from "~/lib/organisms/CustomPopup/CustomPopup";
import { useBotCheck } from "~/lib/ui/hooks/useBotCheck";
import { EMAIL_PATTERN } from "~/lib/utils/email";
import {
  isBotSubmission,
  LEAD_MESSAGES,
  sendingLabel,
  submitLead,
} from "~/lib/utils/lead";

import type { ContactTopic } from "./popupStore";

const TOPICS: ReadonlyArray<readonly [ContactTopic, string]> = [
  ["investing", "Investing"],
  ["tokenizing", "Tokenizing an asset"],
  ["affiliates", "Affiliates"],
  ["press", "Press and partnerships"],
];

const MISSING_MESSAGE = "Add your name, a valid email and a message.";

type Status = { isError: boolean; text: string } | null;
type Field = "email" | "message" | "name";

export type RContactPopupProps = {
  onClose: () => void;
  topic?: ContactTopic;
};

/**
 * "Let's talk", the CEO's contact popup in the zip's popup style: a topic,
 * name, email and message. Opened by the footer and menu "Contact" links and
 * the FAQ "Contact us" button (`data-popup="contact"`, their `mailto:` stays
 * as the no-JS fallback). Sent with submitLead after the bot check; preview
 * line when the server has nothing set up (local dev).
 */
export function RContactPopup({
  onClose,
  topic: initialTopic = "investing",
}: RContactPopupProps) {
  const headingId = useId();
  const statusId = useId();
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [status, setStatus] = useState<Status>(null);
  const [isSent, setIsSent] = useState(false);
  const [invalid, setInvalid] = useState<Partial<Record<Field, boolean>>>({});
  const [isSending, setIsSending] = useState(false);
  const bot = useBotCheck();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (isBotSubmission(data)) return;
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const bad = {
      email: !EMAIL_PATTERN.test(email),
      message: !message,
      name: !name,
    };
    setInvalid(bad);
    const first = (["name", "email", "message"] as const).find((f) => bad[f]);
    if (first) {
      // As in the larger-investor form: only a bad email gets its own message.
      const onlyEmail = first === "email" && !bad.message;
      setStatus({
        isError: true,
        text: onlyEmail ? LEAD_MESSAGES.invalidEmail : MISSING_MESSAGE,
      });
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setIsSending(true);
    const turnstile = await bot.getToken();
    const result = await submitLead({
      fields: {
        email,
        message,
        name,
        topic: TOPICS.find(([key]) => key === topic)?.[1],
      },
      kind: "contact",
      source: "contact-popup",
      turnstile,
    });
    bot.reset();
    setIsSending(false);
    if (result === "ok") setIsSent(true);
    else
      setStatus({ isError: result !== "preview", text: LEAD_MESSAGES[result] });
  };

  /**
   * Drops the red outline from a field as soon as it is edited, and the error
   * line once every marked field has been edited.
   */
  const clearInvalid = (event: FormEvent<HTMLFormElement>) => {
    const field = (event.target as HTMLInputElement).name as Field;
    if (!invalid[field]) return;
    const next = { ...invalid, [field]: false };
    setInvalid(next);
    if (!Object.values(next).some(Boolean)) setStatus(null);
  };

  return (
    <CustomPopup
      className="pop pop-one"
      isOpen
      labelledBy={headingId}
      onClose={onClose}
    >
      <div className="body">
        {isSent ? (
          <>
            <span className="tag">We reply shortly</span>
            <h2 id={headingId}>Message sent</h2>
            <p className="lede">Thanks. We will reply to your email shortly.</p>
            <div className="acts">
              <button className="pill" onClick={onClose} type="button">
                Done
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="tag">We reply shortly</span>
            <h2 id={headingId}>Let&rsquo;s talk</h2>
            <p className="lede">
              Tell us what you need. The right team will pick it up.
            </p>
            <form
              className="cform"
              method="post"
              noValidate
              onFocus={bot.onFormFocus}
              onInput={clearInvalid}
              onSubmit={onSubmit}
            >
              <fieldset className="topics">
                <legend>What is it about?</legend>
                {TOPICS.map(([key, label]) => (
                  <label key={key}>
                    <input
                      checked={topic === key}
                      name="topic"
                      onChange={() => setTopic(key)}
                      type="radio"
                      value={key}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
              {topic === "tokenizing" ? (
                <p className="fine">
                  Asset owners can book a free call with our team on the{" "}
                  <CustomLink onClick={onClose} to="/tokenize#book">
                    Tokenize page
                  </CustomLink>
                  .
                </p>
              ) : null}
              <div className="row">
                <label>
                  <span>Your name</span>
                  <input
                    aria-describedby={statusId}
                    aria-invalid={invalid.name || undefined}
                    autoComplete="name"
                    data-slot="input"
                    maxLength={FIELD_LIMITS.name}
                    name="name"
                    placeholder="Full name"
                    required
                  />
                </label>
                <label>
                  <span>Email</span>
                  <input
                    aria-describedby={statusId}
                    aria-invalid={invalid.email || undefined}
                    autoComplete="email"
                    data-slot="input"
                    maxLength={FIELD_LIMITS.email}
                    name="email"
                    placeholder="name@mail.com"
                    required
                    type="email"
                  />
                </label>
              </div>
              <label>
                <span>Message</span>
                <textarea
                  aria-describedby={statusId}
                  aria-invalid={invalid.message || undefined}
                  data-slot="textarea"
                  maxLength={FIELD_LIMITS.message}
                  name="message"
                  placeholder="How can we help?"
                  required
                  rows={4}
                />
              </label>
              <LeadBotTrap />
              <div className="send">
                <button className="pill" disabled={isSending} type="submit">
                  {isSending ? sendingLabel(bot.isAsking) : "Send message"}
                </button>
                <p className="fine">
                  We use your details only to reply to this message.
                </p>
              </div>
              <p
                className="signup-msg"
                id={statusId}
                role="status"
                style={status?.isError ? { color: "#b3261e" } : undefined}
              >
                {status?.text}
              </p>
            </form>
            <div className="botcheck" ref={bot.slotRef} />
            <p className="find">
              Or find us on <CustomLink to={EQUITEEZ_X_URL}>X</CustomLink>
              <CustomLink to={EQUITEEZ_LINKEDIN_URL}>LinkedIn</CustomLink>
              <CustomLink to={EQUITEEZ_DOCS_URL}>Docs</CustomLink>
            </p>
          </>
        )}
      </div>
    </CustomPopup>
  );
}
