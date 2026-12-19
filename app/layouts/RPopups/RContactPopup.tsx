import { useId, useState, type FormEvent } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import {
  CONTACT_ENDPOINT,
  EQUITEEZ_DOCS_URL,
  EQUITEEZ_LINKEDIN_URL,
  EQUITEEZ_X_URL,
} from "~/consts/links";
import CustomPopup from "~/lib/organisms/CustomPopup/CustomPopup";
import { EMAIL_PATTERN } from "~/lib/utils/email";

import type { ContactTopic } from "./popupStore";

const TOPICS: ReadonlyArray<readonly [ContactTopic, string]> = [
  ["investing", "Investing"],
  ["tokenizing", "Tokenizing an asset"],
  ["affiliates", "Affiliates"],
  ["press", "Press and partnerships"],
];

const MESSAGES = {
  failed: "Something went wrong. Please try again.",
  missing: "Add your name, a valid email and a message.",
  preview: "Preview build: this form is not connected yet.",
} as const;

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
 * as the no-JS fallback). Preview mode while CONTACT_ENDPOINT is empty.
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

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const bad = {
      email: !EMAIL_PATTERN.test(email),
      message: !message,
      name: !name,
    };
    setInvalid(bad);
    if (bad.name || bad.email || bad.message) {
      setStatus({ isError: true, text: MESSAGES.missing });
      return;
    }
    if (!CONTACT_ENDPOINT) {
      setStatus({ isError: false, text: MESSAGES.preview });
      return;
    }

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        body: JSON.stringify({ email, message, name, topic }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      if (response.ok) setIsSent(true);
      else setStatus({ isError: true, text: MESSAGES.failed });
    } catch {
      setStatus({ isError: true, text: MESSAGES.failed });
    }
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
                  name="message"
                  placeholder="How can we help?"
                  required
                  rows={4}
                />
              </label>
              <div className="send">
                <button className="pill" type="submit">
                  Send message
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
