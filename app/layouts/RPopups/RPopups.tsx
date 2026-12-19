import { useEffect, useRef } from "react";

import { hasSignedUp } from "~/lib/utils/signupMemory";
import { useConsent } from "~/providers/ConsentProvider/ConsentProvider";

import {
  closePopup,
  getPopup,
  openPopup,
  popupFromElement,
  usePopup,
  type PopupRequest,
} from "./popupStore";
import { RContactPopup } from "./RContactPopup";
import { RSignupPopup } from "./RSignupPopup";
import { RStakePopup } from "./RStakePopup";

/** Exit intent, as on the CEO's site: wide screens with a mouse, 8s after load. */
const EXIT_MEDIA = "(min-width: 901px) and (pointer: fine)";
const EXIT_DELAY_MS = 8000;
const EXIT_KEY = "eqz_exit";

/** Once per visit. Kept in memory; stored for the tab only after "Accept all". */
let hasShownExit = false;

function readExitShown() {
  try {
    return sessionStorage.getItem(EXIT_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The site's popups, mounted once in root.tsx:
 * - opens the popup an element asks for with `data-popup` (any link or
 *   button, see popupFromElement), so buttons need no wiring and links keep
 *   their `href` as the no-JS fallback;
 * - the "Before you go" exit popup on every page: desktop only, once per
 *   visit, never after a sign-up, nor over another popup, the menu or the
 *   cookie banner;
 * - renders whichever popup is open.
 */
export function RPopups() {
  const popup = usePopup();
  const { consent, isBannerOpen } = useConsent();
  const blockersRef = useRef({ consent, isBannerOpen });
  blockersRef.current = { consent, isBannerOpen };

  useEffect(() => {
    // Capture phase: runs before Remix's <Link> handles the click.
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      const element = target?.closest<HTMLElement>("[data-popup]");
      const request = element ? popupFromElement(element) : null;
      if (!request) return;

      event.preventDefault();
      openPopup(request);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(EXIT_MEDIA);
    const start = Date.now();

    const onMouseOut = (event: MouseEvent) => {
      if (event.relatedTarget || event.clientY > 0) return;
      if (!media.matches || Date.now() - start < EXIT_DELAY_MS) return;
      if (hasShownExit || readExitShown() || hasSignedUp()) return;
      if (
        getPopup() ||
        blockersRef.current.isBannerOpen ||
        document.querySelector("dialog[open]")
      ) {
        return;
      }

      hasShownExit = true;
      if (blockersRef.current.consent === "all") {
        try {
          sessionStorage.setItem(EXIT_KEY, "1");
        } catch {
          // Memory alone still keeps it to once per page session.
        }
      }
      openPopup({ kind: "signup", leaving: true, mode: "early" });
    };

    document.addEventListener("mouseout", onMouseOut);
    return () => document.removeEventListener("mouseout", onMouseOut);
  }, []);

  return popup ? <ActivePopup popup={popup} /> : null;
}

function ActivePopup({ popup }: { popup: PopupRequest }) {
  // A new request (e.g. Stake's button opening the sign-up) remounts the popup.
  const key = JSON.stringify(popup);

  switch (popup.kind) {
    case "signup":
      return (
        <RSignupPopup
          asset={popup.asset}
          key={key}
          leaving={popup.leaving}
          mode={popup.mode}
          onClose={closePopup}
        />
      );
    case "contact":
      return (
        <RContactPopup key={key} onClose={closePopup} topic={popup.topic} />
      );
    case "stake":
      return <RStakePopup key={key} onClose={closePopup} />;
  }
}
