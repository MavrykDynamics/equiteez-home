import { Link, NavLink } from "@remix-run/react";
import type { AnchorHTMLAttributes } from "react";

export type CustomLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "className"
> & {
  className?: string;
  /** Open in a new tab (no referrer). */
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

/**
 * One link for the whole site, so every link behaves the same:
 * - `#id` stays a plain in-page anchor (native jump, honours
 *   `scroll-padding-top`);
 * - internal paths (`/tokenize`, `/#home-calc`) use Remix client navigation,
 *   and Remix's ScrollRestoration lands hash targets below the fixed header;
 * - everything else (`https:`, `mailto:`) is a plain anchor in the same tab,
 *   as in the design, unless `external` is set.
 */
export function CustomLink({
  children,
  className,
  external = false,
  nav = false,
  to,
  ...rest
}: CustomLinkProps) {
  const props = external
    ? { ...rest, referrerPolicy: "no-referrer" as const, target: "_blank" }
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
