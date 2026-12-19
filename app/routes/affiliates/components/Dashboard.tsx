import { memo, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";

import { useImperativeSection } from "~/hooks/useImperativeSection";

import {
  DASH_MODES,
  INITIAL_FEED,
  START_EARNED,
  initDashboard,
  type DashMode,
} from "../scripts/dashboard";
import { formatCents } from "../scripts/format";

const CLAIMABLE = 612.4;
/** How long "Claimed" and the sample payout message stay up (the CEO's timings). */
const CLAIMED_MS = 2400;
const TOAST_MS = 2800;

/** Total, change line and chart: rendered once, then driven by the dashboard script. */
const DashTotals = memo(function DashTotals() {
  return (
    <>
      <div className="dv" data-imperative="">
        <b className="num" id="earned">
          {formatCents(START_EARNED)}
        </b>
        <span className="num" id="sess">
          +$0.00 this session
        </span>
      </div>
      <svg
        aria-hidden="true"
        className="dchart"
        data-imperative=""
        id="dchart"
        preserveAspectRatio="none"
        viewBox="0 0 400 110"
      />
    </>
  );
});

/** The live fee-share rows: the first three on the server, then the dashboard script adds one per tick. */
const DashFeed = memo(function DashFeed() {
  return (
    <ul data-imperative="" id="feed">
      {INITIAL_FEED.map((row) => (
        <li key={row.title + row.note}>
          <img alt="" height={28} src={row.image} width={28} />
          <span>
            <b>{row.title}</b>
            <small>{row.note}</small>
          </span>
          <em>+{formatCents(row.gain)}</em>
        </li>
      ))}
    </ul>
  );
});

/**
 * The hero's sample affiliate dashboard (`.dash`), labelled as a sample. Its
 * Live / 7D / 30D switch and Claim button follow the CEO's site: Claim sends
 * the sample payout (the amount drops to $0.00 and a short message shows).
 */
export function Dashboard() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<DashMode>("Live");
  const [claimable, setClaimable] = useState(CLAIMABLE);
  const [justClaimed, setJustClaimed] = useState(false);
  const [toast, setToast] = useState("");
  const state = useMemo(() => ({ mode }), [mode]);

  useImperativeSection(ref, initDashboard, state);

  useEffect(() => {
    if (!justClaimed) return;
    const timeout = window.setTimeout(() => setJustClaimed(false), CLAIMED_MS);
    return () => window.clearTimeout(timeout);
  }, [justClaimed]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), TOAST_MS);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const claim = () => {
    if (claimable < 0.01) return;
    setToast(`Sample payout: ${formatCents(claimable)} sent to your wallet`);
    setClaimable(0);
    setJustClaimed(true);
  };

  return (
    <div
      aria-label="Sample affiliate dashboard"
      className="dash"
      ref={ref}
      role="group"
    >
      <div className="dh">
        <span>
          Earned <em>sample</em>
        </span>
        <div className="rng">
          {DASH_MODES.map((item) => (
            <button
              aria-pressed={item === mode}
              className={clsx(item === "Live" && "live")}
              key={item}
              onClick={() => setMode(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <DashTotals />
      <div className="dg">
        <div className="dl">
          <div className="row">
            <span>Users trading</span>
            <b className="num">38</b>
          </div>
          <div className="row">
            <span>Your tier</span>
            <b>Builder 1.5x</b>
          </div>
          <div className="bar">
            <i style={{ width: "35%" }} />
          </div>
          <p className="num">1,767 / 5,000 to Partner</p>
          <div className="claim">
            <div>
              <span>Ready to claim</span>
              <b className="num">{formatCents(claimable)}</b>
            </div>
            <button className="cbtn" onClick={claim} type="button">
              {justClaimed ? "Claimed" : "Claim"}
            </button>
          </div>
        </div>
        <div className="feed">
          <p>Live fee share</p>
          <DashFeed />
        </div>
      </div>
      <p className={clsx("dtoast", toast && "on")} role="status">
        {toast}
      </p>
    </div>
  );
}
