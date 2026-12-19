import { memo, useRef, useState } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RPhoto } from "~/lib/atoms/RPhoto";
import { RTerm } from "~/lib/molecules/RTerm";

import { initFlow } from "../scripts/flow";

import { ReviewSwitch, type ReviewOption } from "./ReviewSwitch";

const STAGES = [
  ["s0", "9%", "Asset", "The asset", "Building, bond, casks or gold"],
  [
    "s1",
    "30%",
    "Manager",
    "Asset manager",
    "Collects rent, pays running costs",
  ],
  ["s2", "52%", "Entity", "Legal entity", "Holds this asset and nothing else"],
  ["s3", "73%", "Token", "Token", "A right to net income, per token"],
  ["s4", "91.5%", "You", "Your wallet", "USDT, monthly"],
] as const;

const CELLS = [
  ["office", "Office building"],
  ["gold", "Gold"],
  ["credit", "Private credit"],
  ["cask", "Whisky casks"],
] as const;

/** Take B: four assets, each in its own fence (CSS animation only). */
function AssetCells() {
  return (
    <div className="cells" id="cells">
      {CELLS.map(([key, name], i) => (
        <div className="cell" key={key}>
          <svg aria-hidden="true">
            <rect
              height="100%"
              rx="26"
              style={{ animationDelay: `-${i * 0.4}s` }}
              width="100%"
            />
          </svg>
          <div className="cph">
            <RPhoto
              alt=""
              height={328}
              lazy
              src={`/images/v3/photo-${key}.webp`}
              width={640}
            />
          </div>
          <b>{name}</b>
          <div className="ce">
            Its own legal entity<small>Ring-fenced</small>
          </div>
          <div className="ct" />
          <div aria-hidden="true" className="cdrop">
            {[0, 1, 2].map((j) => (
              <i
                key={j}
                style={{
                  animationDelay: `${(i * 0.45 + j * 0.25).toFixed(2)}s`,
                }}
              />
            ))}
          </div>
          <div className="cp">Holders paid in USDT</div>
        </div>
      ))}
    </div>
  );
}

/**
 * 04 Legal structure (`#backed`): take A follows the income through the
 * ring-fenced entity to your wallet; take B shows every asset in its own
 * fence (review switch, plan section 5.4). Then the four layers and "Who
 * does what" (`.rolesp`).
 */
export const BackedSection = memo(function BackedSection() {
  const ref = useRef<HTMLElement>(null);
  const [opt, setOpt] = useState<ReviewOption>("a");
  useImperativeSection(ref, initFlow);

  return (
    <section
      aria-labelledby="c4-h"
      className="sec ch back"
      data-opt={opt}
      id="backed"
      ref={ref}
    >
      <div className="w">
        <ReviewSwitch
          labels={["A: follow the income", "B: every asset fenced"]}
          onChange={setOpt}
          value={opt}
        />
        <div className="shead split">
          <h2 id="c4-h">
            <span className="ln">04 Legal structure</span>A real asset behind
            every token
          </h2>
          <p className="lede">
            Each asset sits in its own legal entity,{" "}
            <RTerm term="Ring-fenced">ring-fenced</RTerm> from Equiteez and
            every other asset. Its income runs to you in USDT, every month.
          </p>
        </div>
        <div
          aria-label="Income from the asset passes the asset manager, who pays running costs, then the ring-fenced legal entity, then is split per token and paid in USDT to each holder's wallet every month."
          className="dg dflow"
          data-show="a"
          role="img"
        >
          <canvas id="cvFlow" />
          <span className="aph">
            <RPhoto
              alt=""
              height={328}
              id="flImg"
              lazy
              src="/images/v3/photo-office.webp"
              width={640}
            />
          </span>
          {STAGES.map(([key, left, short, name, text]) => (
            <span className={`lb sn ${key}`} key={key} style={{ left }}>
              <b data-s={short}>{name}</b>
              <small>{text}</small>
            </span>
          ))}
          <span className="lb fz" style={{ left: "52%", top: "28%" }}>
            <small>Ring-fenced</small>
          </span>
          <span className="lb cst" style={{ left: "30%", top: "88%" }}>
            <small>Running costs</small>
          </span>
          <p className="dleg">
            <em className="g">Income, in USDT</em>
          </p>
        </div>
        <div className="dcells" data-show="b">
          <AssetCells />
          <div className="eqbar">
            <b>Equiteez</b>
            <span>
              Lists each token in its app. It sits outside every fence, and
              never owns an asset or holds your funds.
            </span>
          </div>
        </div>
        <ol className="nodes4">
          <li>
            <span>The asset</span>
            <b>Building, bond, casks or gold</b>
            <p>
              Independently valued, with its title and documents in the data
              room.
            </p>
          </li>
          <li>
            <span>
              Legal entity <em>holds the asset</em>
            </span>
            <b>Issuance company or cell</b>
            <p>
              Holds this asset and nothing else, so no other business can touch
              it.
            </p>
          </li>
          <li>
            <span>
              Token <em>a note from the entity</em>
            </span>
            <b>Issued by the entity, on Mavryk</b>
            <p>
              A right to part of the entity&apos;s net income and any sale
              proceeds, per its offering.
            </p>
          </li>
          <li>
            <span>
              You <em>hold the token</em>
            </span>
            <b>Your wallet</b>
            <p>
              Dividends arrive in USDT, paid straight to your verified wallet.
            </p>
          </li>
        </ol>
        <div className="rolesp">
          <h3>Who does what</h3>
          <div className="roles">
            <div>
              <b>Asset manager</b>
              <p>
                Runs the asset day to day, collects the rent and pays its
                running costs.
              </p>
            </div>
            <div>
              <b>Issuer controls</b>
              <p>
                Manages supply, freezes tokens for fraud or sanctions, and
                recovers them after loss, theft or inheritance.
              </p>
            </div>
            <div className="eq">
              <b>Equiteez</b>
              <p>
                Lists the token in its app, where trades settle through smart
                contracts on Mavryk. It never owns the asset or holds your
                funds.
              </p>
            </div>
            <div>
              <b>Independent administrator</b>
              <p>
                The cell stays ring-fenced at all times. An administrator, named
                in each offering&apos;s documents, can keep paying income, or
                sell the asset and pay holders.
              </p>
            </div>
          </div>
          <p className="fine" style={{ marginTop: 16 }}>
            This is how most assets on Equiteez are set up. Details can differ
            from asset to asset, and each asset&apos;s offering documents state
            its exact legal terms.
          </p>
        </div>
      </div>
    </section>
  );
});
