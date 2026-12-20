import { memo, useId, useState, type FormEvent } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { contactMailto } from "~/consts/links";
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
import { Arrow } from "~/lib/atoms/RIcons";

import { BOOKING_URL } from "../home.data";

const AMOUNTS = ["$100K to $250K", "$250K to $1M", "$1M to $5M", "Over $5M"];

const MISSING_MESSAGE = "Add your name, a valid email and an amount.";

type Status = { isError: boolean; text: string } | null;
type Field = "amount" | "email" | "name";

/**
 * "Talk to our team", the CEO's larger-investor form (plan 5.7) in the
 * site's popup style: name, email and an amount band, then a time with the
 * team. Sent with submitLead after the bot check. With nothing set up on the
 * server (local dev) the form shows the preview line and offers the booking
 * link.
 */
function InvestorPopup({ onClose }: { onClose: () => void }) {
  const headingId = useId();
  const statusId = useId();
  const [invalid, setInvalid] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [canBook, setCanBook] = useState(false);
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
    const amount = String(data.get("amount") ?? "");

    const bad = {
      amount: !amount,
      email: !EMAIL_PATTERN.test(email),
      name: !name,
    };
    setInvalid(bad);
    const first = (["name", "email", "amount"] as const).find((f) => bad[f]);
    if (first) {
      // Only a bad email gets its own message; anything else missing gets the
      // one that names every field.
      const onlyEmail = first === "email" && !bad.amount;
      setStatus({
        isError: true,
        text: onlyEmail ? LEAD_MESSAGES.invalidEmail : MISSING_MESSAGE,
      });
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setIsSending(true);
    const turnstile = await bot.getToken();
    const result = await submitLead({
      fields: { amount, email, name },
      kind: "investor",
      source: "home-investors",
      turnstile,
    });
    bot.reset();
    setIsSending(false);
    if (result === "ok") setSentTo(email);
    else
      setStatus({ isError: result !== "preview", text: LEAD_MESSAGES[result] });
    if (result === "preview") setCanBook(true);
  };

  const book = (
    <CustomLink className="pill" to={BOOKING_URL}>
      Pick a time <Arrow className="arr" />
    </CustomLink>
  );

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
        <span className="tag">For larger investors</span>
        {sentTo ? (
          <>
            <h2 id={headingId}>Thanks. We&rsquo;ll be in touch.</h2>
            <p className="lede">
              Pick a time for your call now, or someone from our team will email{" "}
              {sentTo} within one working day.
            </p>
            <div className="acts">{book}</div>
          </>
        ) : (
          <>
            <h2 id={headingId}>Talk to our team</h2>
            <p className="lede">
              Leave your details. Then pick a time for a call with our team.
            </p>
            <form
              className="cform"
              method="post"
              noValidate
              onFocus={bot.onFormFocus}
              onInput={clearInvalid}
              onSubmit={onSubmit}
            >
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
              <fieldset
                aria-describedby={statusId}
                aria-invalid={invalid.amount || undefined}
                className="topics"
              >
                <legend>How much are you looking to invest?</legend>
                {AMOUNTS.map((amount) => (
                  <label key={amount}>
                    <input name="amount" required type="radio" value={amount} />
                    <span>{amount}</span>
                  </label>
                ))}
              </fieldset>
              <LeadBotTrap />
              <div className="send">
                <button className="pill" disabled={isSending} type="submit">
                  {isSending ? sendingLabel(bot.isAsking) : "Book a call"}
                </button>
                {canBook ? book : null}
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
          </>
        )}
      </div>
    </CustomPopup>
  );
}

/**
 * Investing $100,000 or more? (`#home-investors`): a direct line to the team.
 * "Book a call" opens the larger-investor form; the booking link stays as the
 * no-JS fallback.
 */
export const LargerInvestorsSection = memo(function LargerInvestorsSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <section aria-labelledby="big-h" className="big" id="home-investors">
        <div className="w">
          <div className="box">
            <div>
              <h2 id="big-h">Investing $100,000 or more?</h2>
              <p className="lede">
                Family offices, funds and larger investors get a direct line to
                our team, not a waitlist.
              </p>
              <div className="acts">
                <a
                  className="pill light"
                  href={BOOKING_URL}
                  onClick={(event) => {
                    event.preventDefault();
                    setIsOpen(true);
                  }}
                >
                  Book a call <Arrow className="arr" />
                </a>
                <a
                  className="pill out"
                  href={contactMailto("Larger investment enquiry")}
                >
                  Email
                </a>
              </div>
            </div>
            <ul className="perks">
              <li>
                <i>1</i>
                <b>A walkthrough of each offering</b>
                <span>
                  The structure, the documents and the numbers, with someone who
                  knows them.
                </span>
              </li>
              <li>
                <i>2</i>
                <b>Help with onboarding</b>
                <span>
                  Verification and funding handled with you, step by step.
                </span>
              </li>
              <li>
                <i>3</i>
                <b>Early notice of new offerings</b>
                <span>
                  Hear about new assets first, where each offering&apos;s terms
                  allow.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>
      {isOpen ? <InvestorPopup onClose={() => setIsOpen(false)} /> : null}
    </>
  );
});
