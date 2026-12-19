import { useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "~/lib/ui/hooks/useMediaQuery";

/**
 * True once the element has been `threshold` in view, then stays true
 * (the design's run-once IntersectionObservers on `#race` and `#gantt`).
 * With `stillOnReducedMotion`, reduced motion makes it true straight away.
 */
export function useInViewOnce(
  ref: RefObject<HTMLElement>,
  threshold: number,
  stillOnReducedMotion = false
) {
  const [isIn, setIsIn] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (stillOnReducedMotion && prefersReducedMotion()) {
      setIsIn(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsIn(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, stillOnReducedMotion, threshold]);

  return isIn;
}
