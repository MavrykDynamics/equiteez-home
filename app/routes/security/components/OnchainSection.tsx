import { memo, useRef } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { useImperativeSection } from "~/hooks/useImperativeSection";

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
          <h2 id="priv-h">
            <span className="ln">05 Transparency</span>Privacy protected. Every
            transaction verifiable onchain.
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
            style={{ marginTop: 28 }}
            to="https://nexus.mavryk.org/explorer"
          >
            Verify it yourself{" "}
            <svg aria-hidden="true" className="arr" viewBox="0 0 16 16">
              <path
                d="M3 8h9.5M8.5 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          </CustomLink>
        </div>
        <ChainFeed />
      </div>
    </section>
  );
});
