import { memo, useId, useState, type FormEvent } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { contactMailto } from "~/consts/links";
import CustomPopup from "~/lib/organisms/CustomPopup/CustomPopup";

import { BOOKING_URL } from "../home.data";
import { Arrow } from "./Arrow";

/**
 * Where larger-investor leads go. Empty until launch: the form runs in
 * preview mode and then offers the booking link. POST body:
 * `{ name, email, amount }`.
 */
const INVESTOR_ENDPOINT = "";

const AMOUNTS = ["$100K to $250K", "$250K to $1M", "$1M to $5M", "Over $5M"];

const MESSAGES = {
  failed: "Something went wrong. Please try again.",
  preview: "Preview build: this form is not connected yet.",
} as const;

type Status = { isError: boolean; text: string } | null;

/**
 * "Talk to our team", the CEO's larger-investor form (plan 5.7) in the
 * site's popup style: name, email and an amount band, then a time with the
 * team. Preview mode while INVESTOR_ENDPOINT is empty.
 */
function InvestorPopup({ onClose }: { onClose: () => void }) {
  const headingId = useId();
  const [status, setStatus] = useState<Status>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [canBook, setCanBook] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const amount = String(data.get("amount") ?? "");

    if (!INVESTOR_ENDPOINT) {
      setStatus({ isError: false, text: MESSAGES.preview });
      setCanBook(true);
      return;
    }
    try {
      const response = await fetch(INVESTOR_ENDPOINT, {
        body: JSON.stringify({ amount, email, name }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      if (response.ok) setSentTo(email);
      else setStatus({ isError: true, text: MESSAGES.failed });
    } catch {
      setStatus({ isError: true, text: MESSAGES.failed });
    }
  };

  const book = (
    <CustomLink className="pill" to={BOOKING_URL}>
      Pick a time <Arrow className="arr" />
    </CustomLink>
  );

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
            <form className="cform" method="post" onSubmit={onSubmit}>
              <div className="row">
                <label>
                  <span>Your name</span>
                  <input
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
                    autoComplete="email"
                    data-slot="input"
                    name="email"
                    placeholder="name@mail.com"
                    required
                    type="email"
                  />
                </label>
              </div>
              <fieldset className="topics">
                <legend>How much are you looking to invest?</legend>
                {AMOUNTS.map((amount) => (
                  <label key={amount}>
                    <input name="amount" required type="radio" value={amount} />
                    <span>{amount}</span>
                  </label>
                ))}
              </fieldset>
              <div className="send">
                <button className="pill" type="submit">
                  Book a call
                </button>
                {canBook ? book : null}
              </div>
              <p
                className="signup-msg"
                role="status"
                style={status?.isError ? { color: "#b3261e" } : undefined}
              >
                {status?.text}
              </p>
            </form>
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
