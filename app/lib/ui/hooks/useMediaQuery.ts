import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";

/** The phone layer breakpoint used across the site (BUILD.md section 8). */
export const PHONE_QUERY = "(max-width:760px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** useLayoutEffect in the browser, useEffect on the server (no SSR warning). */
export const useIsomorphicLayoutEffect =
  typeof document === "undefined" ? useEffect : useLayoutEffect;

const getServerSnapshot = () => false;

/**
 * Live `matchMedia` result. Always `false` during server render and hydration,
 * then the real value, so markup never mismatches. Use it for behaviour, and
 * CSS media queries for anything visible on first paint.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query]
  );
  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query]
  );

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const useIsPhone = () => useMediaQuery(PHONE_QUERY);
export const usePrefersReducedMotion = () =>
  useMediaQuery(REDUCED_MOTION_QUERY);

/** Non-hook check for event handlers and effects. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia(REDUCED_MOTION_QUERY).matches;
