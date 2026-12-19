import type { ReactNode } from "react";

import { RFooter } from "~/layouts/RFooter";
import { RHeader } from "~/layouts/RHeader";
import { RPhoneDock, type RPhoneConfig } from "~/layouts/RPhoneDock";

import { SiteMenuProvider } from "./siteMenu";

/** Default target of the "Join waitlist" pills: the home page's sign-up. */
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
   * Target of every "Join waitlist" pill (header, side menu, default dock
   * button): `#early-access` on Home, `/#early-access` on Tokenize, `#join` on
   * Affiliates and Security. Defaults to the home page's sign-up.
   */
  waitlistHref?: string;
};

/**
 * Page shell used by every page: header (with its side menu), `<main>`,
 * footer and the phone dock.
 */
const PageLayout = ({
  children,
  headerSolid = false,
  mainClassName,
  phone,
  waitlistHref = DEFAULT_WAITLIST_HREF,
}: PageLayoutProps) => (
  <SiteMenuProvider>
    <RHeader solid={headerSolid} waitlistHref={waitlistHref} />
    <main className={mainClassName}>{children}</main>
    <RFooter />
    <RPhoneDock config={phone} waitlistHref={waitlistHref} />
  </SiteMenuProvider>
);

export default PageLayout;
