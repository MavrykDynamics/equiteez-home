import type { MetaFunction } from "@remix-run/node";

import { RLandingPage } from "./components/RLandingPage";

export const meta: MetaFunction = () => {
  return [
    { title: "Equiteez | Invest in real-world assets, no minimum" },
    {
      name: "description",
      content:
        "Invest in real estate, private credit, gold and more. No minimum. Earn monthly in USDT and sell any hour on a 24/7 orderbook.",
    },
  ];
};

export default function Index() {
  return <RLandingPage />;
}
