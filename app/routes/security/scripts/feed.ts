import type { ImperativeSection } from "~/hooks/useImperativeSection";
import { prefersReducedMotion } from "~/lib/diagram";

/** Sample onchain activity, labelled on the page as a sample feed. */
const FEED: readonly (readonly [
  what: string,
  route: string,
  amount: string,
])[] = [
  ["Loan opened, CRED collateral", "mv1PKtn…odzs → Maven vault", "$5,541"],
  ["Stake, MVRK", "mv1JBFn…A27t → staking", "8,600 MVRK"],
  ["Stake, MVRK", "mv1hCH9…NCyM → staking", "2,700 MVRK"],
  ["Order placed, sell 15 XAUG", "mv1rm3s…ViR7 → orderbook", "ask $131.36"],
  ["Withdrawal, USDT", "mv1gNUu…6mbp → mBridge", "$347"],
];
const ROWS = 5;
const FIRST_BLOCK = 4812331;

/**
 * 05 Transparency: the sample onchain feed (`#cfeed`), a new row and a new
 * block number every 2.8 seconds. Still under reduced motion.
 */
export function initFeed(root: HTMLElement): ImperativeSection<undefined> {
  const ul = root.querySelector<HTMLUListElement>("#cfeed");
  const blkEl = root.querySelector<HTMLElement>("#blk");
  if (!ul || !blkEl) return { cleanup() {} };

  let k = 0;
  let blk = FIRST_BLOCK;
  const push = () => {
    const [a, b, c] = FEED[k++ % FEED.length];
    const li = document.createElement("li");
    const what = document.createElement("b");
    const route = document.createElement("small");
    const amount = document.createElement("span");
    what.textContent = a;
    route.textContent = b;
    amount.textContent = c;
    // appendChild/insertBefore: the Cloudflare worker types shadow append/prepend.
    li.appendChild(what);
    li.appendChild(route);
    li.appendChild(amount);
    ul.insertBefore(li, ul.firstChild);
    while (ul.children.length > ROWS) ul.lastElementChild?.remove();
  };

  ul.replaceChildren();
  for (let i = 0; i < ROWS; i++) push();
  const timer = prefersReducedMotion()
    ? 0
    : window.setInterval(() => {
        push();
        blk += 1;
        blkEl.textContent = blk.toLocaleString("en-US");
      }, 2800);

  return {
    cleanup() {
      window.clearInterval(timer);
      ul.replaceChildren();
      blkEl.textContent = FIRST_BLOCK.toLocaleString("en-US");
    },
  };
}
