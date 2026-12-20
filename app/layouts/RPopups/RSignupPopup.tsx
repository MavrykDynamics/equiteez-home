import { useId, useState, type ReactNode } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_PRIVACY_URL, EQUITEEZ_TERMS_URL } from "~/consts/links";
import { REmailSignup } from "~/lib/molecules/REmailSignup";
import CustomPopup from "~/lib/organisms/CustomPopup/CustomPopup";

import type { SignupMode } from "./popupStore";

/** The picture behind the popup's three points (the home hero skyline). */
const POPUP_IMAGE = "/images/v3/sky-dubai.webp";

type NextStep = { href: string; label: string; note: string };

type SignupCopy = {
  doneLede: (email: ReactNode, asset: string) => ReactNode;
  heading: (asset: string) => string;
  lede: string;
  next: readonly [NextStep, NextStep];
  submit: string;
  tag: string;
};

const SEE_HOW: NextStep = {
  href: "/#how",
  label: "See how it works",
  note: "From building to token to your wallet",
};
const KEEP_SAFE: NextStep = {
  href: "/security",
  label: "How we keep assets safe",
  note: "Non-custodial wallets and ring-fenced assets",
};

/** The CEO's popup wording, in sentence case. */
const SIGNUP_COPY: Record<SignupMode, SignupCopy> = {
  early: {
    doneLede: (email) => (
      <>
        You&rsquo;re signed up with {email}. We&rsquo;ll email you when the
        first assets open.
      </>
    ),
    heading: () => "Invest in real assets. No minimum.",
    lede: "Be first in when the first assets open. It takes about 30 seconds.",
    next: [SEE_HOW, KEEP_SAFE],
    submit: "Get early access",
    tag: "Early access",
  },
  notify: {
    doneLede: (email, asset) => (
      <>
        You&rsquo;re signed up with {email}. We&rsquo;ll email you before{" "}
        {asset} opens.
      </>
    ),
    heading: (asset) => `Be first in when ${asset} opens.`,
    lede: "We’ll email you before it opens. It takes about 30 seconds.",
    next: [SEE_HOW, KEEP_SAFE],
    submit: "Notify me",
    tag: "Notify me",
  },
  affiliate: {
    doneLede: (email) => (
      <>
        Your link and code are on the way. We&rsquo;ll email {email} the day the
        program opens.
      </>
    ),
    heading: () => "Affiliate links are coming soon.",
    lede: "Get your link and code first. We’ll email you when the program opens.",
    next: [
      {
        href: "/affiliates#calc",
        label: "See what you could earn",
        note: "Try the network calculator",
      },
      {
        href: "/#assets",
        label: "See what users can buy",
        note: "The assets your network will trade",
      },
    ],
    submit: "Join the affiliate list",
    tag: "Affiliate program",
  },
};

/** Which list each popup mode signs up to. */
const SIGNUP_KIND = {
  affiliate: "affiliate",
  early: "waitlist",
  notify: "notify",
} as const satisfies Record<SignupMode, string>;

/** The zip's own "Before you go" popup (`#pop`), shown on exit intent. */
const LEAVING_COPY = {
  heading: "Be first in when the first assets open",
  lede: "Join the early access list. It takes about 30 seconds, and there is no commitment.",
  tag: "Before you go",
} as const;

export type RSignupPopupProps = {
  asset?: string;
  leaving?: boolean;
  mode: SignupMode;
  onClose: () => void;
};

/**
 * The one sign-up popup, built from the zip's "Before you go" popup (`.pop`):
 * the skyline with three points on the left, the form on the right (stacked
 * on phones). Every "Get early access", "Notify me" and "Get your link"
 * button opens it (`data-popup`, see popupStore). After a successful sign-up
 * it shows "You're on the list" with two next steps; in preview mode
 * (no endpoint) the form shows its preview line instead.
 */
export function RSignupPopup({
  asset,
  leaving = false,
  mode,
  onClose,
}: RSignupPopupProps) {
  const headingId = useId();
  const [doneEmail, setDoneEmail] = useState<string | null>(null);
  const copy = SIGNUP_COPY[mode];
  const assetName = asset ?? "the marketplace";

  return (
    <CustomPopup
      className="pop"
      isOpen
      labelledBy={headingId}
      onClose={onClose}
    >
      <div aria-hidden="true" className="vis">
        <img alt="" height={1067} src={POPUP_IMAGE} width={1600} />
        <ul>
          <li>
            <b>No minimum</b>
            <span>Buy any amount, one share at a time</span>
          </li>
          <li>
            <b>Paid monthly</b>
            <span>Income in USDT, to your own wallet</span>
          </li>
          <li>
            <b>Sell any hour</b>
            <span>A 24/7 orderbook, no blackout dates</span>
          </li>
        </ul>
      </div>
      <div className="body">
        {doneEmail ? (
          <>
            <span className="tag">{copy.tag}</span>
            <h2 id={headingId}>You&rsquo;re on the list.</h2>
            <p className="lede">
              {copy.doneLede(<b>{doneEmail}</b>, assetName)}
            </p>
            <ul className="next">
              {copy.next.map((step) => (
                <li key={step.href}>
                  <CustomLink onClick={onClose} to={step.href}>
                    <b>{step.label}</b>
                    <span>{step.note}</span>
                  </CustomLink>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <span className="tag">{leaving ? LEAVING_COPY.tag : copy.tag}</span>
            <h2 id={headingId}>
              {leaving ? LEAVING_COPY.heading : copy.heading(assetName)}
            </h2>
            <p className="lede">{leaving ? LEAVING_COPY.lede : copy.lede}</p>
            <REmailSignup
              asset={mode === "notify" ? asset : undefined}
              inputId="email-pop"
              kind={SIGNUP_KIND[mode]}
              onSuccess={setDoneEmail}
              placeholder="Your email"
              submitClassName="pill"
              submitLabel={copy.submit}
            />
            <p className="fine">
              By continuing you agree to the{" "}
              <CustomLink to={EQUITEEZ_TERMS_URL}>Terms</CustomLink> and{" "}
              <CustomLink to={EQUITEEZ_PRIVACY_URL}>Privacy Policy</CustomLink>.
              Not available in restricted countries.
            </p>
          </>
        )}
      </div>
    </CustomPopup>
  );
}
