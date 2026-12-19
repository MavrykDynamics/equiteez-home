import clsx from "clsx";
import { useId, type ReactNode } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { RPhoto } from "~/lib/atoms/RPhoto";

export type RMarketingCtaAction = {
  href: string;
  label: string;
  /** Open a site popup instead (`data-popup`); `href` stays the no-JS fallback. */
  popup?: string;
  /** "light" (default): the white pill; "out": the outlined pill. */
  variant?: "light" | "out";
};

export type RMarketingCtaSectionProps = {
  /** Pills under the text (`.acts`), e.g. Tokenize's "Book a free call". */
  actions?: readonly RMarketingCtaAction[];
  /** The small line at the end (`.alt`), e.g. "Own an asset? Tokenize it on Equiteez". */
  alt?: ReactNode;
  /** Anything else under the text, usually the sign-up form (REmailSignup). */
  children?: ReactNode;
  className?: string;
  /** The intro paragraph (`.lede`). */
  description: ReactNode;
  heading: ReactNode;
  /** `#early-access`, `#join`, `#talk`... */
  id: string;
  /** Background photo, dotted and faded in once near the viewport. */
  image?: string;
};

/**
 * The closing call to action every page ends with (`section.tcta`, styles in
 * app/styles/index.css and phone.css): a big heading on the left; the text,
 * then a sign-up form and/or pills, then an optional small line on the right.
 * Home early access, Affiliates and Security "join", Tokenize "talk to us",
 * About's closing links.
 */
export function RMarketingCtaSection({
  actions,
  alt,
  children,
  className,
  description,
  heading,
  id,
  image,
}: RMarketingCtaSectionProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={clsx("tcta ht-edge flip", className)}
      id={id}
    >
      <div aria-hidden="true" className="bg">
        {image ? <RPhoto alt="" lazy src={image} /> : null}
      </div>
      <div className="w in">
        <h2 id={headingId}>{heading}</h2>
        <div>
          <p className="lede">{description}</p>
          {children}
          {actions?.length ? (
            <div className="acts">
              {actions.map((action) => (
                <CustomLink
                  className={clsx("pill", action.variant ?? "light")}
                  data-popup={action.popup}
                  key={action.label}
                  to={action.href}
                >
                  {action.label}
                </CustomLink>
              ))}
            </div>
          ) : null}
          {alt ? <p className="alt">{alt}</p> : null}
        </div>
      </div>
    </section>
  );
}
