import clsx from "clsx";
import { useId, type ReactNode } from "react";

export type RPageHeroProps = {
  /** Buttons under the text (pills), wrapped in `.acts`. */
  actions?: ReactNode;
  /** Extra class on the section, e.g. a page modifier. */
  className?: string;
  heading: ReactNode;
  /** Section id; the dock and phone layer treat `#top` as the hero. */
  id?: string;
  /** The intro paragraph (`.sub`). */
  sub?: ReactNode;
  /** The small label above the heading (`.tag.dark`). */
  tag?: ReactNode;
};

/**
 * The dark page hero of the inner pages (`section.phero`, styles in
 * app/styles/index.css and phone.css): tag, heading, intro and buttons.
 * About and Risk use it as is; pages with art next to the text keep their
 * own hero markup on the same `.phero` styles.
 */
export function RPageHero({
  actions,
  className,
  heading,
  id = "top",
  sub,
  tag,
}: RPageHeroProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={clsx("phero page-hero", className)}
      id={id}
    >
      <div className="w">
        {tag ? <span className="tag dark">{tag}</span> : null}
        <h1 id={headingId}>{heading}</h1>
        {sub ? <p className="sub">{sub}</p> : null}
        {actions ? <div className="acts">{actions}</div> : null}
      </div>
    </section>
  );
}
