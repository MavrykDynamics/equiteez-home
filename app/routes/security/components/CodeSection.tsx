import { memo, useMemo, useRef, useState } from "react";

import { CustomLink } from "~/a11y/CustomLink";
import { useImperativeSection } from "~/hooks/useImperativeSection";
import { RTerm } from "~/lib/molecules/RTerm";
import { RTabSwitcher } from "~/lib/organisms/RTabSwitcher/RTabSwitcher";

import { initProof, type ProofMode, type ProofState } from "../scripts/proof";

const RULES = [
  [
    "Trades settle exactly as the order was placed.",
    "order price = filled price, for every order",
  ],
  [
    "Dividends reach every verified holder's wallet.",
    "sum paid = sum owed, to the last cent",
  ],
  [
    "Fees can never exceed the published rate.",
    "fee charged ≤ published rate, always",
  ],
] as const;

const MODES = [
  { id: "tested", label: "Tested" },
  { id: "proven", label: "Proven" },
] as const;

const CERTIK = "https://skynet.certik.com/projects/mavryk-network";

type Audit = {
  contract: string;
  what: string;
  auditor: string;
  /** The public report; none while the audit is scheduled. */
  report?: string;
};

const AUDITS: readonly Audit[] = [
  {
    auditor: "CertiK",
    contract: "Launchpad",
    report: CERTIK,
    what: "One set price for every buyer, with limits per wallet.",
  },
  {
    auditor: "CertiK",
    contract: "Orderbook",
    report: CERTIK,
    what: "Orders match onchain between wallets, any hour.",
  },
  {
    auditor: "CertiK",
    contract: "RWA token and verification",
    report: CERTIK,
    what: "Its issuer manages supply, can freeze tokens for fraud or sanctions, and can recover them for lost or stolen wallets and inheritance.",
  },
  {
    auditor: "To be named",
    contract: "Any-chain deposit router",
    what: "Brings in USDT from other chains in one transaction.",
  },
  {
    auditor: "CertiK",
    contract: "Mavryk bridge",
    report: CERTIK,
    what: "Moves USDT between Arbitrum and Mavryk.",
  },
  {
    auditor: "Hashlock",
    contract: "Vesting",
    report: "https://hashlock.com/audits/mavryk",
    what: "Releases locked tokens on a set schedule.",
  },
];

/** "Some", then the share of cases covered; the script counts it up. */
const CasesCovered = memo(function CasesCovered() {
  return (
    <b data-imperative id="prN">
      Some
    </b>
  );
});

/**
 * 03 Code (`#code`): tested versus proven on a field of cases, three rules
 * to pick from, then the audit table (`#audits`).
 */
export const CodeSection = memo(function CodeSection() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<ProofMode>("tested");
  const [rule, setRule] = useState(0);
  const state = useMemo<ProofState>(
    () => ({ mode, onMode: setMode, rule }),
    [mode, rule]
  );
  useImperativeSection(ref, initProof, state);

  return (
    <section aria-labelledby="c3-h" className="sec ch" id="code" ref={ref}>
      <div className="w">
        <div className="pgrid2">
          <div>
            <h2 id="c3-h">
              <span className="ln">03 Code</span>Built to be proven, not just
              tested
            </h2>
            <p className="lede">
              Tests check the cases someone thought of. The codebase is written
              in a language built for formal verification, so its core rules can
              be proven to hold in every case.
            </p>
            <ol className="prules" id="prules">
              {RULES.map(([text, code], index) => (
                <li className={index === rule ? "on" : undefined} key={code}>
                  <button onClick={() => setRule(index)} type="button">
                    <p>{text}</p>
                    <code>{code}</code>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="dproof">
            <div className="dph">
              <RTabSwitcher
                activeTabId={mode}
                ariaLabel="Tested or proven"
                id="prSeg"
                onChange={(id) => setMode(id as ProofMode)}
                tabs={MODES}
              />
              <span className="dpn">
                <small>Cases covered</small>
                <CasesCovered />
              </span>
            </div>
            <canvas
              aria-label="A field of dots, one for every possible case. Testing lights up a scattered few. A proof lights up every one."
              id="cvProof"
              role="img"
            />
            <p className="dpc" id="prCap">
              {mode === "proven"
                ? "A proof holds for every case, including the ones nobody thought to test."
                : "Each dot is a case. Tests light up the ones someone thought of."}
            </p>
            <code id="prCode">{RULES[rule][1]}</code>
          </div>
        </div>
        <div className="aud" id="audits">
          <div className="shead split">
            <h3>
              <span className="ln">The proof</span>Checked line by line before
              launch
            </h3>
            <p className="lede">
              Each core contract is reviewed by an outside auditor before
              launch, and every report is public.
            </p>
          </div>
          <div aria-label="Contract audits" className="atab" role="table">
            <div className="ar ah" role="row">
              <span role="columnheader">Contract</span>
              <span role="columnheader">What it does</span>
              <span role="columnheader">Auditor</span>
              <span role="columnheader">Status</span>
            </div>
            <div id="arows">
              {AUDITS.map((audit) => (
                <div className="ar" key={audit.contract} role="row">
                  <b role="cell">
                    {audit.contract === "Launchpad" ? (
                      <RTerm term="Launchpad" />
                    ) : (
                      audit.contract
                    )}
                  </b>
                  <p role="cell">{audit.what}</p>
                  <span className="who" role="cell">
                    {audit.auditor}
                  </span>
                  <span className="st" role="cell">
                    {audit.report ? (
                      <>
                        <span className="chip">Audited</span>
                        <CustomLink to={audit.report}>Report</CustomLink>
                      </>
                    ) : (
                      <>
                        <span className="chip sch">Scheduled</span>
                        <span className="pend">Report pending</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
