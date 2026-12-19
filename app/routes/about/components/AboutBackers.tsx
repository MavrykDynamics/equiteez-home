import { useId } from "react";

import { RBackerLogos } from "~/templates/RBackers";

/**
 * The backers, with the CEO's About heading over the shared logo row (the
 * Home row's "Built on Mavryk Network" line would repeat the section above).
 */
export function AboutBackers() {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="abackers" id="backers">
      <div className="w">
        <div className="box">
          <span className="tag">Backers</span>
          <h2 id={headingId}>With strategic support from</h2>
          <RBackerLogos />
        </div>
      </div>
    </section>
  );
}
