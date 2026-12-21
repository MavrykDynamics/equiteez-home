import { useEffect, useRef } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { EQUITEEZ_PRIVACY_URL } from "~/consts/links";
import { useConsent } from "~/providers/ConsentProvider/ConsentProvider";

/**
 * The cookie banner (`.cookies`, styles in app/styles/index.css), in the
 * CEO's wording: "Accept all" as the main button and "Essential only" as the
 * outlined secondary one, same size and one click each, plus the privacy
 * policy. Rendered on the server while no choice exists; closing
 * the page or scrolling is not consent. Reopened from the footer's "Cookie
 * settings", which moves focus into it and back again after the choice.
 */
export function RCookieBanner() {
  const { choose, consent, isBannerOpen } = useConsent();
  const bannerRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isBannerOpen) {
      // Only a reopened banner takes focus; the first one waits to be reached.
      if (consent === null) return;
      if (document.activeElement instanceof HTMLElement) {
        openerRef.current = document.activeElement;
      }
      bannerRef.current?.focus();
      return;
    }
    openerRef.current?.focus();
    openerRef.current = null;
  }, [consent, isBannerOpen]);

  if (!isBannerOpen) return null;

  return (
    <section
      aria-labelledby="cookies-h"
      className="cookies"
      ref={bannerRef}
      tabIndex={-1}
    >
      <p>
        <b id="cookies-h">Cookies</b> We use essential cookies to run the site
        and, with your consent, analytics to improve it.{" "}
        <CustomLink to={EQUITEEZ_PRIVACY_URL}>Privacy policy</CustomLink>
      </p>
      <div className="acts">
        <button
          className="pill out"
          onClick={() => choose("essential")}
          type="button"
        >
          Essential only
        </button>
        <button className="pill" onClick={() => choose("all")} type="button">
          Accept all
        </button>
      </div>
    </section>
  );
}
