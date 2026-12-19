import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import {
  EQUITEEZ_CONTACT_PATH,
  EQUITEEZ_DOCS_URL,
  EQUITEEZ_LINKEDIN_URL,
  EQUITEEZ_X_URL,
} from "~/consts/links";
import { useSiteMenu } from "~/layouts/PageLayout/siteMenu";
import { Hamburger } from "~/lib/atoms/Hamburger/Hamburger";
import { isBackdropClick, markBackdropPress } from "~/lib/utils/dialogBackdrop";
import { RLogo } from "~/lib/atoms/RLogo";
import {
  prefersReducedMotion,
  useIsomorphicLayoutEffect,
} from "~/lib/ui/hooks/useMediaQuery";

import styles from "./RHeader.module.css";

export type RHeaderNavItem = {
  href: string;
  label: string;
  /** Open a site popup instead (`data-popup`); `href` stays the no-JS fallback. */
  popup?: string;
};

export type RHeaderProps = {
  /** Page links, in order, shown in the header and the side menu. */
  navItems?: RHeaderNavItem[];
  /**
   * Keep the header solid from the first paint. For pages whose top is light
   * (/about, error pages). Pages with a dark hero leave it off: the header is
   * transparent over the hero and turns solid after 55% of the viewport.
   */
  solid?: boolean;
  /**
   * No-JS fallback of the "Get early access" pills (header and side menu); with
   * JavaScript they open the sign-up popup.
   */
  waitlistHref: string;
};

const defaultNavItems: RHeaderNavItem[] = [
  { href: "/", label: "Invest" },
  { href: "/tokenize", label: "Tokenize" },
  { href: "/affiliates", label: "Affiliates" },
  { href: "/security", label: "Security" },
  { href: EQUITEEZ_DOCS_URL, label: "Docs" },
];

/** The small links under the page links in the side menu. */
const menuLinks: RHeaderNavItem[] = [
  { href: "/#home-calc", label: "ROI calculator" },
  { href: "/#home-investors", label: "Larger investors" },
  { href: "/about", label: "About" },
  { href: EQUITEEZ_CONTACT_PATH, label: "Contact", popup: "contact" },
];

/** Where across the bar the page behind it is sampled (fractions of the width). */
const SAMPLE_POINTS = [0.15, 0.32, 0.5, 0.68, 0.85];

/**
 * Whether the first visible, opaque background behind (x, y), header
 * excluded, is dark. A hit inside a faded-out or hidden layer (a stage
 * between scenes) is skipped. One walk up the parents per hit.
 */
function isDarkAt(header: HTMLElement, x: number, y: number): boolean {
  for (const element of document.elementsFromPoint(x, y)) {
    if (header.contains(element)) continue;
    let luminance: number | null = null;
    let isFaded = false;
    for (let n: Element | null = element; n; n = n.parentElement) {
      const style = getComputedStyle(n);
      if (Number(style.opacity) < 0.5 || style.visibility === "hidden") {
        isFaded = true;
        break;
      }
      if (luminance !== null) continue;
      const match = style.backgroundColor.match(
        /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/
      );
      if (match && (match[4] === undefined || Number(match[4]) > 0.5)) {
        const [r, g, b] = match.slice(1, 4).map(Number);
        luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
    }
    if (isFaded) continue;
    return luminance !== null && luminance < 90;
  }
  return false;
}

/**
 * Whether the page under the header's bar is mostly dark: sampled at five
 * points across the bar, so a dark card in a light section doesn't flip it.
 */
function isDarkBehind(header: HTMLElement): boolean {
  const y = header.getBoundingClientRect().bottom - 8;
  const dark = SAMPLE_POINTS.filter((f) =>
    isDarkAt(header, window.innerWidth * f, y)
  ).length;
  return dark * 2 > SAMPLE_POINTS.length;
}

/** Matches the side menu's slide-out transition (.38s). */
const MENU_CLOSE_MS = 380;
/** Above this width the side menu closes (the header shows the links). */
const MENU_BREAKPOINT = 880;

/**
 * Fixed 56px site header plus the side menu it opens. The current page link
 * gets `aria-current="page"` from the route. Below 880px the links give way
 * to the burger; at 760px and below the header scrolls away and its pill
 * hides (the phone dock carries it).
 *
 * The side menu is a native modal `<dialog>`, so focus is trapped and the page
 * behind is inert while it is open. Opened by the burger or the phone dock
 * (shared state in PageLayout); closed by the X, Escape, a backdrop click, any
 * link click, or the window growing past 880px.
 */
export function RHeader({
  navItems = defaultNavItems,
  solid = false,
  waitlistHref,
}: RHeaderProps) {
  const menu = useSiteMenu();
  const headerRef = useRef<HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOverDark, setIsOverDark] = useState(false);

  useIsomorphicLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const scrolled = window.scrollY > window.innerHeight * 0.55;
      setIsScrolled(scrolled);
      // Only the glass bar uses the tint, and only while it is on screen
      // (on phones the header scrolls away).
      const header = headerRef.current;
      if (
        (solid || scrolled) &&
        header &&
        header.getBoundingClientRect().bottom > 8
      ) {
        setIsOverDark(isDarkBehind(header));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [solid]);

  const isGlass = solid || isScrolled;

  return (
    <>
      <header
        className={clsx(
          styles.header,
          isGlass && styles.solid,
          isGlass && isOverDark && styles.dark
        )}
        id="nav"
        ref={headerRef}
      >
        <div className={clsx("w", styles.inner)}>
          <RLogo className={styles.logo} />
          <nav aria-label="Site">
            {navItems.map((item) => (
              <CustomLink key={item.label} nav to={item.href}>
                {item.label}
              </CustomLink>
            ))}
          </nav>
          <CustomLink
            className={clsx("pill", styles.pill)}
            data-popup="early"
            to={waitlistHref}
          >
            Get early access
          </CustomLink>
          <Hamburger
            aria-controls="menu"
            aria-haspopup="dialog"
            checked={menu.isOpen}
            className={styles.burger}
            id="burger"
            setChecked={menu.setIsOpen}
          />
        </div>
      </header>
      <SideMenu navItems={navItems} waitlistHref={waitlistHref} />
    </>
  );
}

function SideMenu({
  navItems,
  waitlistHref,
}: Required<Pick<RHeaderProps, "navItems" | "waitlistHref">>) {
  const { isOpen, setIsOpen } = useSiteMenu();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isIn, setIsIn] = useState(false);
  const close = () => setIsOpen(false);

  // Open: show the modal, then add the "in" class on the next frame so it
  // slides in. Close: drop it, then close the dialog once the slide-out ran.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      const frame = requestAnimationFrame(() => setIsIn(true));
      return () => cancelAnimationFrame(frame);
    }

    setIsIn(false);
    if (!dialog.open) return;
    const timer = window.setTimeout(
      () => dialog.open && dialog.close(),
      prefersReducedMotion() ? 0 : MENU_CLOSE_MS
    );
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onResize = () => {
      if (window.innerWidth > MENU_BREAKPOINT) setIsOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen, setIsOpen]);

  return (
    // Clicks on the backdrop land on the dialog itself; link clicks close too.
    // Keyboard users close it with Escape (onCancel) or the X button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      aria-label="Menu"
      className={clsx(styles.menu, isIn && styles.in)}
      id="menu"
      onCancel={(event) => {
        // Escape: run the animated close instead of the instant native one.
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        const target = event.target as Element;
        if (isBackdropClick(event) || target.closest("a")) close();
      }}
      onPointerDown={markBackdropPress}
      ref={dialogRef}
    >
      <div className={styles.mi}>
        <div className={styles.mt}>
          <RLogo className={styles.lg} isLink={false} />
          <button
            aria-label="Close menu"
            className={styles.mx}
            id="menuX"
            onClick={close}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 14 14">
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        </div>
        <nav aria-label="Pages" className={styles.mp}>
          {navItems.map((item, index) => (
            <CustomLink
              key={item.label}
              nav
              style={{ transitionDelay: `${0.06 + index * 0.04}s` }}
              to={item.href}
            >
              {item.label}
            </CustomLink>
          ))}
        </nav>
        <div className={styles.ml}>
          {menuLinks.map((link) => (
            <CustomLink data-popup={link.popup} key={link.label} to={link.href}>
              {link.label}
            </CustomLink>
          ))}
        </div>
        <div className={styles.mb}>
          <CustomLink
            className={clsx("pill", styles.pill)}
            data-popup="early"
            to={waitlistHref}
          >
            Get early access
          </CustomLink>
          <div className={styles.ms}>
            <span>Follow Equiteez</span>
            <div>
              <CustomLink aria-label="Equiteez on X" to={EQUITEEZ_X_URL}>
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.2 2.5h3.3l-7.3 8.3 8.6 10.7h-6.7l-5.3-6.5-6 6.5H1.5l7.8-8.9L1 2.5h6.9l4.8 6zm-1.2 17h1.9L7.1 4.4H5.1z" />
                </svg>
              </CustomLink>
              <CustomLink
                aria-label="Equiteez on LinkedIn"
                to={EQUITEEZ_LINKEDIN_URL}
              >
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.75 9.75h3.8v1.6h.06c.53-1 1.85-1.9 3.79-1.9 4.05 0 4.6 2.5 4.6 5.8V21h-4v-5.1c0-1.3-.03-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4z" />
                </svg>
              </CustomLink>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
