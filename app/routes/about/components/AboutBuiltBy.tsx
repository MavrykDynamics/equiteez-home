import { useId } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { MAVRYK_NETWORK_URL } from "~/consts/links";

import { RMavrykMark } from "~/lib/atoms/RMavrykMark";

const MAVRYK_DYNAMICS_URL = "https://mavrykdynamics.com/";

/** "Who runs Equiteez": the company behind it, and the chain it settles on. */
export function AboutBuiltBy() {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="abuilt" id="who">
      <div className="w in">
        <div>
          <span className="tag">Who runs Equiteez</span>
          <h2 id={headingId}>Built by Mavryk&nbsp;Dynamics</h2>
        </div>
        <div>
          <p className="lede">
            Equiteez is built and operated by{" "}
            <CustomLink className="co" to={MAVRYK_DYNAMICS_URL}>
              Mavryk Dynamics
            </CustomLink>
            , the company behind Mavryk Network, a layer 1 blockchain made for
            real-world assets. The same team wrote the contracts, runs the
            platform and works with every asset owner.
          </p>
          <p className="settled">
            Settled on
            <CustomLink aria-label="Mavryk Network" to={MAVRYK_NETWORK_URL}>
              <RMavrykMark />
            </CustomLink>
          </p>
        </div>
      </div>
    </section>
  );
}
