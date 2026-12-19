import { RTerm } from "~/lib/molecules/RTerm";

import { Dashboard } from "./Dashboard";

const STEPS = [
  [
    "Get your link",
    "Your link and code are ready in about 30 seconds, with no identity check to join.",
  ],
  [
    "Share with your community",
    "Post it, mention it on your podcast or share it on Instagram. Anyone who signs up through it stays linked to you for life.",
  ],
  [
    "Get paid per trade",
    "Their secondary market trades earn you points, and each point pays 20 cents.",
  ],
] as const;

/** Hero (`#top`): the pitch, the sample dashboard and the three steps (a swipe row on phones). */
export function AffiliatesHero() {
  return (
    <section aria-labelledby="a-h" className="phero ahero dk" id="top">
      <div className="w agrid">
        <div>
          <span className="tag dark">Affiliate program, secondary market</span>
          <h1 id="a-h">Bring users. Earn as they{"\u00a0"}trade.</h1>
          <p className="sub">
            Share one link. Every $1 of fees a user you invited pays on the
            Equiteez secondary market earns you points, and every point pays 20
            cents, in <RTerm term="USDT" /> and RWA tokens.
          </p>
          <div className="acts">
            <a className="pill light" data-popup="affiliate" href="#join">
              Get your link
            </a>
            <a className="pill out" href="#calc">
              See what you could earn
            </a>
          </div>
        </div>
        <Dashboard />
      </div>
      <div className="w">
        <ol className="how3 hcols">
          {STEPS.map(([title, text], index) => (
            <li key={title}>
              <span>{index + 1}</span>
              <div>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
