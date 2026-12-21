import { memo, useRef } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { useImperativeSection } from "~/hooks/useImperativeSection";
import { Arrow } from "~/lib/atoms/RIcons";

import { initFeed } from "../scripts/feed";

/** The sample feed; the script fills the rows and ticks the block number. */
const ChainFeed = memo(function ChainFeed() {
  return (
    <div className="chainfeed">
      <div className="cfh">
        <span>
          Mavryk block{" "}
          <b className="num" data-imperative id="blk">
            4,812,331
          </b>
        </span>
        <em>Sample feed</em>
      </div>
      <ul data-imperative id="cfeed" />
    </div>
  );
});

/** 05 Transparency (`#onchain`): privacy, onchain records and a sample feed. */
export const OnchainSection = memo(function OnchainSection() {
  const ref = useRef<HTMLElement>(null);
  useImperativeSection(ref, initFeed);

  return (
    <section
      aria-labelledby="priv-h"
      className="sec priv"
      id="onchain"
      ref={ref}
    >
      <div className="w pvgrid">
        <div>
          {/* each sentence stays together: the break falls at the full stop */}
          <h2 id="priv-h">
            <span className="inline-block">Privacy protected.</span>{" "}
            <span className="inline-block">
              Every transaction verifiable onchain.
            </span>
          </h2>
          <p className="lede">
            Every trade, dividend and token in circulation is recorded on Mavryk
            the moment it happens and shows instantly on each asset page. No
            waiting for a quarterly report and no numbers to take on faith.
            Wallets show only as addresses, and your name and ID never go
            onchain.
          </p>
          <CustomLink
            className="pill out"
            to="https://nexus.mavryk.org/explorer"
          >
            Verify it yourself <Arrow className="arr" />
          </CustomLink>
        </div>
        <ChainFeed />
      </div>
    </section>
  );
});
