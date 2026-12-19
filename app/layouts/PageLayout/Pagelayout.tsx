import type { ReactNode } from "react";

import { RFooter } from "~/layouts/RFooter";
import { RHeader } from "~/layouts/RHeader";
import { RPhoneDock, type RPhoneConfig } from "~/layouts/RPhoneDock";

import { SiteMenuProvider } from "./siteMenu";

/** No-JS fallback of the "Get early access" pills: the home page's sign-up. */
const DEFAULT_WAITLIST_HREF = "/#early-access";

export type PageLayoutProps = {
  /** The page's sections, rendered inside `<main>`. */
  children?: ReactNode;
  /** Header solid from first paint, for pages with a light top (see RHeader). */
  headerSolid?: boolean;
  /** Optional class on `<main>`. */
  mainClassName?: string;
  /** The page's phone layer: dock button, section names, swipe rows. */
  phone?: RPhoneConfig;
  /**
   * Where every "Get early access" pill (header, side menu, default dock button)
   * goes without JavaScript; with it they open the sign-up popup.
   * `#early-access` on Home, `/#early-access` on Tokenize, `#join` on
   * Affiliates and Security. Defaults to the home page's sign-up.
   */
  waitlistHref?: string;
};

/**
 * Page shell used by every page: a "Skip to content" link, the header (with
 * its side menu), `<main id="main">`, the footer and the phone dock. The
 * cookie banner and popups are site-wide and live in root.tsx.
 */
const PageLayout = ({
  children,
  headerSolid = false,
  mainClassName,
  phone,
  waitlistHref = DEFAULT_WAITLIST_HREF,
}: PageLayoutProps) => (
  <SiteMenuProvider>
    <a className="skip" href="#main">
      Skip to content
    </a>
    <RHeader solid={headerSolid} waitlistHref={waitlistHref} />
    <main className={mainClassName} id="main" tabIndex={-1}>
      {children}
    </main>
    <RFooter />
    <RPhoneDock config={phone} waitlistHref={waitlistHref} />
  </SiteMenuProvider>
);

export default PageLayout;
