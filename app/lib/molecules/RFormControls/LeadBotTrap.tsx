import { BOT_TRAP_FIELD } from "~/lib/utils/lead";

/**
 * The hidden "Website" field every lead form carries. People never see or
 * reach it (off-screen via `.bot-trap` in index.css, out of the tab order and
 * hidden from screen readers); a bot that fills it in is ignored
 * (`isBotSubmission`).
 */
export function LeadBotTrap() {
  return (
    <label aria-hidden="true" className="bot-trap">
      Website
      <input autoComplete="off" name={BOT_TRAP_FIELD} tabIndex={-1} />
    </label>
  );
}
