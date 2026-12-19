import { useId } from "react";

import CustomPopup from "~/lib/organisms/CustomPopup/CustomPopup";

import { openPopup } from "./popupStore";

/** The CEO's 10 indicative staking tiers: [MVRK staked, fee discount, new launches]. */
const TIERS: ReadonlyArray<readonly [string, string, string]> = [
  ["1,000", "2% off", "Public window"],
  ["5,000", "4% off", "Public window"],
  ["10,000", "6% off", "Public window"],
  ["25,000", "9% off", "12h early"],
  ["50,000", "13% off", "12h early"],
  ["100,000", "18% off", "12h early"],
  ["250,000", "24% off", "24h early"],
  ["500,000", "31% off", "24h early"],
  ["1M", "40% off", "48h early"],
  ["2.5M", "50% off", "48h early"],
];

/**
 * "Stake MVRK. Pay lower fees.": the CEO's staking tiers popup, in the zip's
 * popup style. Opened by the footer's "Stake MVRK" link and the home page's
 * Stake MVRK card (`data-popup="stake"`). Its button hands over to the
 * sign-up popup.
 */
export function RStakePopup({ onClose }: { onClose: () => void }) {
  const headingId = useId();

  return (
    <CustomPopup
      className="pop pop-one pop-stake"
      isOpen
      labelledBy={headingId}
      onClose={onClose}
    >
      <div className="body">
        <span className="tag">MVRK staking</span>
        <h2 id={headingId}>Stake MVRK. Pay lower fees.</h2>
        <p className="lede">
          Staked MVRK cuts your trading fee, keeps earning staking rewards and
          gets you into new launches early.
        </p>
        <div className="stiers">
          <table className="num">
            <thead>
              <tr>
                <th scope="col">Tier</th>
                <th scope="col">MVRK staked</th>
                <th scope="col">Fee discount</th>
                <th scope="col">New launches</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map(([staked, discount, launches], index) => (
                <tr key={staked}>
                  <td>
                    <i>{index + 1}</i>
                  </td>
                  <td>{staked}</td>
                  <td>
                    <b>{discount}</b>
                  </td>
                  <td>{launches}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="send">
          <p className="fine">
            Indicative tiers. Final amounts are confirmed at launch.
          </p>
          <button
            className="pill"
            onClick={() => openPopup({ kind: "signup", mode: "early" })}
            type="button"
          >
            Get early access
          </button>
        </div>
      </div>
    </CustomPopup>
  );
}
