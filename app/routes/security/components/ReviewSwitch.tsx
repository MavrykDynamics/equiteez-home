import { useSearchParams } from "@remix-run/react";
import { useEffect, useRef } from "react";

export type ReviewOption = "a" | "b";

export type ReviewSwitchProps = {
  /** Labels of take A and take B. */
  labels: readonly [a: string, b: string];
  onChange: (option: ReviewOption) => void;
  value: ReviewOption;
};

/**
 * The yellow "Review" switch (`.rv`) between two takes of a section, for the
 * owner to choose. Shown only when the address has `?review=1`; everyone
 * else sees take A. Remove it, and the losing take, once a take is chosen.
 */
export function ReviewSwitch({ labels, onChange, value }: ReviewSwitchProps) {
  const [params] = useSearchParams();
  const first = useRef(true);

  // Swipe rows and canvases re-measure, as in the design.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.dispatchEvent(new Event("resize"));
  }, [value]);

  if (params.get("review") !== "1") return null;

  return (
    <div className="rv">
      <span>Review</span>
      {(["a", "b"] as const).map((option, index) => (
        <button
          aria-pressed={value === option}
          className={value === option ? "on" : undefined}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          {labels[index]}
        </button>
      ))}
    </div>
  );
}
