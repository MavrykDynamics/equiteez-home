import clsx from "clsx";
import { memo, useRef } from "react";

import { useInViewOnce } from "./useInViewOnce";

/** [stage, detail, start week, end week, bar label, bar style]; 14 columns: W1 to W12, Live, after. */
const STAGES = [
  ["Assess", "Asset review and pricing proposal", 0, 1, "Week 1", ""],
  ["Structure", "SPV or cell and offering documents", 1, 6, "Weeks 2 to 6", ""],
  ["Issue", "Tokens minted on audited contracts", 5, 8, "Weeks 6 to 8", ""],
  ["Offer", "Primary sale on the Launchpad", 7, 12, "Weeks 8 to 12", "g"],
  [
    "Trade and pay dividends",
    "24/7 orderbook and monthly USDT payouts",
    12,
    14,
    "First dividend",
    "gold",
  ],
  ["Borrow", "Holders borrow against their tokens", 12, 14, "Ongoing", "d"],
] as const;

const WEEKS = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);

/**
 * "From first call to global markets" (`#process`): a Gantt-style timeline
 * (`#gantt`) whose bars grow once it is 30% in view; a list on phones.
 */
export const ProcessSection = memo(function ProcessSection() {
  const ganttRef = useRef<HTMLDivElement>(null);
  const isIn = useInViewOnce(ganttRef, 0.3, true);

  return (
    <section aria-labelledby="proc-h" className="proc" id="process">
      <div className="w">
        <div className="shead">
          <h2 id="proc-h">From first call to global markets</h2>
          <p className="lede">
            About twelve weeks from the first call to a live sale. Then your
            asset trades every day and pays every month.
          </p>
        </div>
        <div className={clsx("gantt", isIn && "in")} id="gantt" ref={ganttRef}>
          <div className="gh">
            <span />
            <div className="wk">
              {WEEKS.map((week) => (
                <span key={week}>{week}</span>
              ))}
              <span>Live</span>
              <span />
            </div>
          </div>
          {STAGES.map(([stage, detail, start, end, label, style], i) => (
            <div className="gr" key={stage}>
              <div className="lb">
                <b>{stage}</b>
                <span>{detail}</span>
              </div>
              <div className="track">
                <span aria-hidden="true" className="live" />
                <span
                  className={clsx("bar2", style)}
                  style={{
                    left: `calc(100% / 14 * ${start})`,
                    transitionDelay: `${i * 0.14}s`,
                    width: `calc(100% / 14 * ${end - start} - 4px)`,
                  }}
                >
                  {label}
                </span>
              </div>
            </div>
          ))}
          <div className="gh">
            <span />
            <div className="wk">
              <span
                className="launch"
                style={{
                  gridColumn: "12/15",
                  justifySelf: "start",
                  transform: "translateX(calc(100% - 4px))",
                }}
              >
                Launch
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
