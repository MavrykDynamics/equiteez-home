import { memo } from "react";

import { RPhoto } from "~/lib/atoms/RPhoto";

import { BookForm } from "./BookForm";
import { PHOTO_HEIGHT, PHOTO_WIDTH, PHOTOS } from "./deals";

/** React 18 does not know `fetchPriority`; the lowercase attribute passes through. */
const HIGH_PRIORITY: Record<string, string> = { fetchpriority: "high" };

/** Hero (`#top`): the pitch on the left, the booking form (`#book`) on the right. */
export const HeroSection = memo(function HeroSection() {
  return (
    <section aria-labelledby="t-h" className="thero" id="top">
      <div aria-hidden="true" className="tbg">
        <RPhoto
          alt=""
          {...HIGH_PRIORITY}
          height={PHOTO_HEIGHT}
          id="heroImg"
          src={PHOTOS.office}
          width={PHOTO_WIDTH}
        />
      </div>
      <div className="w tgrid">
        <div className="tcopy">
          <span className="tag dark">For asset owners</span>
          <h1 id="t-h">
            Tokenize your asset. Reach global{"\u00a0"}investors.
          </h1>
          <p className="sub">
            Raise capital from investors worldwide and keep control of your
            asset. Your investors get monthly payouts and a market to trade on
            24/7. No upfront platform fee: we earn when your asset sells and
            trades.
          </p>
          <dl className="facts hcols">
            <div>
              <dt>Pay on success</dt>
              <dd>No upfront platform fee</dd>
            </div>
            <div>
              <dt>8 to 12 weeks</dt>
              <dd>Target time to launch</dd>
            </div>
            <div>
              <dt>$10B</dt>
              <dd>Asset pipeline</dd>
            </div>
            <div>
              <dt>Any asset</dt>
              <dd>That earns or holds value</dd>
            </div>
          </dl>
          <a className="seehow" href="#how">
            See how it works{" "}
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
          </a>
        </div>
        <BookForm />
      </div>
    </section>
  );
});
