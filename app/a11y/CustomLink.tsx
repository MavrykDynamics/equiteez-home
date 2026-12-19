import { Link, NavLink } from "@remix-run/react";
import type { AnchorHTMLAttributes } from "react";

import { EXTERNAL_LINK_REL, NEW_TAB_TARGET } from "~/consts/links";

export type CustomLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "className"
> & {
  className?: string;
  /**
   * Open in a new tab with `rel="noopener noreferrer"`. Defaults to on for
   * links to other sites (`http(s):`), off for everything else.
   */
  external?: boolean;
  /**
   * Mark the link `aria-current="page"` while its route is open (header and
   * side menu page links). Only applies to internal paths.
   */
  nav?: boolean;
  to: string;
};

const isInternalPath = (to: string) =>
  to.startsWith("/") && !to.startsWith("//");

const isOtherSite = (to: string) => /^(https?:)?\/\//i.test(to);

/**
 * One link for the whole site, so every link behaves the same:
 * - `#id` stays a plain in-page anchor (native jump, honours
 *   `scroll-padding-top`);
 * - internal paths (`/tokenize`, `/#home-calc`) use Remix client navigation,
 *   and Remix's ScrollRestoration lands hash targets below the fixed header;
 * - other sites open in a new tab with `rel="noopener noreferrer"`, as on
 *   the CEO's site; `mailto:` stays a plain anchor in the same tab.
 */
export function CustomLink({
  children,
  className,
  external,
  nav = false,
  to,
  ...rest
}: CustomLinkProps) {
  const opensNewTab = external ?? isOtherSite(to);
  const props = opensNewTab
    ? { ...rest, rel: EXTERNAL_LINK_REL, target: NEW_TAB_TARGET }
    : rest;

  if (!isInternalPath(to)) {
    return (
      <a className={className} href={to} {...props}>
        {children}
      </a>
    );
  }

  if (nav) {
    return (
      // A className function stops NavLink adding its own "active" class.
      <NavLink
        className={() => className ?? ""}
        end={to === "/"}
        to={to}
        {...props}
      >
        {children}
      </NavLink>
    );
  }

  return (
    <Link className={className} to={to} {...props}>
      {children}
    </Link>
  );
}
