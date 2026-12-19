import { memo, useMemo, useRef, useState } from "react";

import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";

import { initKey, type KeyState } from "../scripts/key";

import { ReviewSwitch, type ReviewOption } from "./ReviewSwitch";

const STEPS = [
  [
    "Made apart",
    "Your key is generated as shares from the first second. Nobody ever sees a whole key, including Equiteez and Dynamic.",
  ],
  [
    "Held apart",
    "One share stays in your browser, one on Dynamic's secure server, and an optional third in your own cloud backup.",
  ],
  [
    "Signs together",
    "To trade, each share produces part of a signature. The parts combine. The shares never do.",
  ],
] as const;

/** Take B's line under the switches. */
const shareMessage = (a: boolean, b: boolean) =>
  a && b
    ? "Both shares signed the sell order. They never met."
    : a
      ? "Your share is ready. It needs Dynamic's share to sign."
      : b
        ? "Dynamic's share is ready. It can do nothing without yours."
        : "Switch on a share to sign a sell order.";

/** The diagram's status label; the script writes it as the shares sign. */
const KeyStat = memo(function KeyStat() {
  return (
    <span className="lb" style={{ left: "50%", top: "90%" }}>
      <b data-imperative id="keyStat">
        Waiting to sign
      </b>
    </span>
  );
});

/**
 * 02 Your key (`#key`): two key shares that sign without meeting. Take A is
 * an auto-playing three-step story, take B lets the visitor switch each share
 * on (review switch, plan section 5.4).
 */
export const KeySection = memo(function KeySection() {
  const ref = useRef<HTMLElement>(null);
  const [opt, setOpt] = useState<ReviewOption>("a");
  const [step, setStep] = useState(0);
  const [shareA, setShareA] = useState(false);
  const [shareB, setShareB] = useState(false);
  const state = useMemo<KeyState>(
    () => ({ onStep: setStep, opt, shareA, shareB }),
    [opt, shareA, shareB]
  );
  useImperativeSection(ref, initKey, state);

  return (
    <section
      aria-labelledby="c2-h"
      className="sec chk"
      data-opt={opt}
      id="key"
      ref={ref}
    >
      <div className="w">
        <ReviewSwitch
          labels={["A: the story", "B: try it"]}
          onChange={setOpt}
          value={opt}
        />
        <div className="shead split">
          <h2 id="c2-h">
            <span className="ln">02 Your key</span>Your key is never in one
            place
          </h2>
          <p className="lede">
            Your wallet&apos;s key is made as separate shares that never meet.
            They sign together without being joined, so the whole key does not
            exist anywhere, not even while you trade.
          </p>
        </div>
        <div
          aria-label="Two key shares, one on your device and one in a secure enclave at Dynamic. Each produces part of a signature. The parts combine into one signature while the shares stay apart, so the whole key is never assembled."
          className="dg dkey"
          role="img"
        >
          <canvas id="cvKey" />
          <span className="lb" style={{ left: "19%", top: "90%" }}>
            <b>Your share</b>
            <small>On your device</small>
          </span>
          <span className="lb" style={{ left: "81%", top: "90%" }}>
            <b>Dynamic&apos;s share</b>
            <small>In a secure enclave</small>
          </span>
          <span className="lb gh" style={{ left: "50%", top: "9%" }}>
            <b>The whole key</b>
            <small>Never assembled</small>
          </span>
          <KeyStat />
        </div>
        <ol className="ksteps" data-show="a">
          {STEPS.map(([title, text], index) => (
            <li className={index === step ? "on" : undefined} key={title}>
              <button type="button">
                <i>{index + 1}</i>
                <b>{title}</b>
                <span>{text}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="ktry" data-show="b">
          <div className="kbtns">
            <button
              aria-pressed={shareA}
              id="kA"
              onClick={() => setShareA((on) => !on)}
              type="button"
            >
              <i />
              Your share
            </button>
            <button
              aria-pressed={shareB}
              id="kB"
              onClick={() => setShareB((on) => !on)}
              type="button"
            >
              <i />
              Dynamic&apos;s share
            </button>
          </div>
          <p id="kMsg">{shareMessage(shareA, shareB)}</p>
        </div>
        <ul className="kfacts hcols">
          <li>
            <b>One share moves nothing</b>
            <p>Signing takes two key shares, so one alone moves nothing.</p>
          </li>
          <li>
            <b>No seed phrase</b>
            <p>
              Sign in with email or Google. Protect your email with two-step
              sign-in, and add a passkey for extra security.
            </p>
          </li>
          <li>
            <b>Always recoverable, always yours</b>
            <p>
              Lose your device? Recover your wallet with your email. You can
              export your keys any time.
            </p>
          </li>
          <li>
            <b>
              <RTerm term="MPC" /> by Dynamic, a Fireblocks company
            </b>
            <p>
              Dynamic is SOC 2 Type II compliant, with regular independent
              audits and a public bug bounty.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
});
