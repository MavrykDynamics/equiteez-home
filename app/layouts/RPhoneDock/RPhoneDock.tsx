import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { useSiteMenu } from "~/layouts/PageLayout/siteMenu";
import { usePopup, type SignupMode } from "~/layouts/RPopups";
import { Hamburger } from "~/lib/atoms/Hamburger/Hamburger";
import { PHONE_QUERY } from "~/lib/ui/hooks/useMediaQuery";
import { useHasSignedUp } from "~/lib/utils/signupMemory";
import { useConsent } from "~/providers/ConsentProvider/ConsentProvider";

import {
  attachSwipeRow,
  resolvePhoneTarget,
  type RPhoneTarget,
} from "./phoneLayer";

export type RPhoneDockState = {
  /** What the shared rule would decide (shown after about a third of the hero). */
  defaultShow: boolean;
  /** The page's `#top` section, if it has one. */
  hero: HTMLElement | null;
  scrollY: number;
  viewportHeight: number;
};

/**
 * A page's phone layer. Define it once at module level (a new object on every
 * render re-runs the setup).
 */
export type RPhoneConfig = {
  /**
   * The dock's main button: [label, href]. Defaults to "Get early access", which
   * opens the sign-up popup (the page's waitlist target is the no-JS fallback).
   */
  cta?: readonly [label: string, href: string];
  /**
   * The sign-up popup a custom `cta` opens instead of following its link
   * (Affiliates: "affiliate"). Leave out for a plain link (Tokenize "Book a call").
   */
  ctaPopup?: SignupMode;
  /** Sections the dock names and counts, in page order: [element, label]. */
  names?: ReadonlyArray<readonly [RPhoneTarget, string]>;
  /** Grids that become horizontal swipe rows with dots at 760px and below. */
  swipe?: readonly RPhoneTarget[];
  /** Hide the dock while any of these is on screen (the home page hides it over the sign-up and footer). */
  hideNear?: readonly RPhoneTarget[];
  /** Replace the rule for when the dock shows (the home page shows it after 35% of the hero). */
  showWhen?: (state: RPhoneDockState) => boolean;
  /** Called once on mount and whenever the phone breakpoint is crossed. */
  onPhoneChange?: (isPhone: boolean) => void;
};

type DockView = {
  count: string;
  label: string;
  progress: number;
  show: boolean;
};

const HIDDEN_VIEW: DockView = {
  count: "",
  label: "",
  progress: 0,
  show: false,
};
const NO_CONFIG: RPhoneConfig = {};

const sameView = (a: DockView, b: DockView) =>
  a.show === b.show &&
  a.label === b.label &&
  a.count === b.count &&
  a.progress === b.progress;

export type RPhoneDockProps = {
  config?: RPhoneConfig;
  /** Default target of the dock button. */
  waitlistHref: string;
};

/**
 * The 64px bar fixed to the bottom of phone screens (`.mbar`, styles in
 * app/styles/phone.css): current section name, "n of N", a progress line,
 * the page's main button and a menu button. It shows once the visitor is
 * about a third into the hero and hides while a text field has focus, while
 * the menu, a popup or the cookie banner is open. Its sign-up button opens
 * the sign-up popup and goes away once the visitor has signed up. It also
 * applies the page's swipe rows. Hidden above 760px by CSS.
 */
export function RPhoneDock({
  config = NO_CONFIG,
  waitlistHref,
}: RPhoneDockProps) {
  const menu = useSiteMenu();
  const popup = usePopup();
  const { isBannerOpen } = useConsent();
  const hasSignedUp = useHasSignedUp();
  const [view, setView] = useState<DockView>(HIDDEN_VIEW);
  // Callbacks are read through a ref so a page passing new functions does not re-run the setup.
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const sections = (config.names ?? [])
      .map(([target, label]) => [resolvePhoneTarget(target), label] as const)
      .filter((entry): entry is readonly [HTMLElement, string] => !!entry[0]);
    const rows = (config.swipe ?? [])
      .map(resolvePhoneTarget)
      .filter((row): row is HTMLElement => !!row)
      .map(attachSwipeRow);
    const hero = document.getElementById("top");
    const onScreen = new Set<Element>();
    let isTyping = false;

    const update = () => {
      if (!mq.matches) {
        setView((prev) => (prev.show ? { ...prev, show: false } : prev));
        return;
      }

      const y = window.scrollY;
      const vh = window.innerHeight;
      const first = sections[1]
        ? sections[1][0].getBoundingClientRect().top + y
        : hero
          ? hero.offsetHeight
          : Infinity;
      const defaultShow = y > Math.min(first - vh * 0.7, vh * 0.35);
      const { showWhen } = configRef.current;
      const wantsShow = showWhen
        ? showWhen({ defaultShow, hero, scrollY: y, viewportHeight: vh })
        : defaultShow;

      const middle = vh * 0.4;
      let current = 0;
      sections.forEach(([element], index) => {
        if (element.getBoundingClientRect().top <= middle) current = index;
      });

      const next: DockView = {
        count: sections.length ? `${current + 1} of ${sections.length}` : "",
        label: sections[current]?.[1] ?? "",
        progress: ((current + 1) / Math.max(1, sections.length)) * 100,
        show: !isTyping && onScreen.size === 0 && wantsShow,
      };
      setView((prev) => (sameView(prev, next) ? prev : next));
    };

    const nearObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) =>
        entry.isIntersecting
          ? onScreen.add(entry.target)
          : onScreen.delete(entry.target)
      );
      update();
    });
    (config.hideNear ?? [])
      .map(resolvePhoneTarget)
      .forEach((element) => element && nearObserver.observe(element));

    const onFocusIn = (event: FocusEvent) => {
      isTyping =
        event.target instanceof Element &&
        event.target.matches("input,textarea,select");
      update();
    };
    const onFocusOut = () => {
      isTyping = false;
      update();
    };
    const onBreakpoint = () => {
      rows.forEach((row) => row.setEnabled(mq.matches));
      update();
      configRef.current.onPhoneChange?.(mq.matches);
    };

    onBreakpoint();
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    mq.addEventListener("change", onBreakpoint);

    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      mq.removeEventListener("change", onBreakpoint);
      nearObserver.disconnect();
      rows.forEach((row) => row.destroy());
    };
  }, [config]);

  const [ctaLabel, ctaHref] = config.cta ?? ["Get early access", waitlistHref];
  const ctaPopup = config.cta ? config.ctaPopup : "early";
  const isShown = view.show && !menu.isOpen && !popup && !isBannerOpen;

  return (
    <div className={clsx("mbar", isShown && "show")} id="mbar">
      <span className="mprog" style={{ width: `${view.progress}%` }} />
      <p>
        <b>{view.label}</b>
        <span>{view.count}</span>
      </p>
      {ctaPopup && hasSignedUp ? null : (
        <CustomLink className="pill" data-popup={ctaPopup} to={ctaHref}>
          {ctaLabel}
        </CustomLink>
      )}
      <Hamburger
        aria-controls="menu"
        aria-haspopup="dialog"
        checked={menu.isOpen}
        setChecked={menu.setIsOpen}
      />
    </div>
  );
}
