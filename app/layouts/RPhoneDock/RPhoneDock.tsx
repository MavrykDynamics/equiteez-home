import { useEffect, useRef } from "react";

import { PHONE_QUERY } from "~/lib/ui/hooks/useMediaQuery";

import {
  attachSwipeRow,
  resolvePhoneTarget,
  type RPhoneTarget,
} from "./phoneLayer";

/**
 * A page's phone layer. Define it once at module level (a new object on every
 * render re-runs the setup).
 */
export type RPhoneConfig = {
  /** Grids that become horizontal swipe rows with dots at 760px and below. */
  swipe?: readonly RPhoneTarget[];
  /** Called once on mount and whenever the phone breakpoint is crossed. */
  onPhoneChange?: (isPhone: boolean) => void;
};

const NO_CONFIG: RPhoneConfig = {};

export type RPhoneDockProps = {
  config?: RPhoneConfig;
};

/**
 * The page's phone layer: turns the page's grids into swipe rows at 760px and
 * below and tells the page when the phone breakpoint is crossed. It draws
 * nothing; on phones the site header stays pinned at the top instead of a
 * bottom bar (app/layouts/RHeader).
 */
export function RPhoneDock({ config = NO_CONFIG }: RPhoneDockProps) {
  // Callbacks are read through a ref so a page passing new functions does not re-run the setup.
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const rows = (config.swipe ?? [])
      .map(resolvePhoneTarget)
      .filter((row): row is HTMLElement => !!row)
      .map(attachSwipeRow);

    const onBreakpoint = () => {
      rows.forEach((row) => row.setEnabled(mq.matches));
      configRef.current.onPhoneChange?.(mq.matches);
    };

    onBreakpoint();
    mq.addEventListener("change", onBreakpoint);
    return () => {
      mq.removeEventListener("change", onBreakpoint);
      rows.forEach((row) => row.destroy());
    };
  }, [config]);

  return null;
}
