import type { LinksFunction } from "@remix-run/cloudflare";

import PageLayout from "~/layouts/PageLayout/Pagelayout";
import type { RPhoneConfig } from "~/layouts/RPhoneDock";
import { pageMeta } from "~/lib/utils/pageMeta";
import { SITE_PAGES } from "~/lib/utils/sitePages";

import { SecurityPage } from "./components/SecurityPage";
import stylesheet from "./security.css?url";

const page = pageMeta(SITE_PAGES.security);

export const meta = page.meta;
export const handle = page.handle;

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

/** Phone layer: swipe rows. */
const phone: RPhoneConfig = {
  swipe: [".facts3", ".ksteps", ".prules", ".cells", ".nodes4", ".feat3"],
};

export default function Security() {
  return (
    <PageLayout
      mainClassName="page-security"
      phone={phone}
      waitlistHref="#join"
    >
      <SecurityPage />
    </PageLayout>
  );
}
