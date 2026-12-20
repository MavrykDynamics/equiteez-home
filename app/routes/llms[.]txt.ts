import type { LoaderFunctionArgs } from "@remix-run/cloudflare";

import {
  EQUITEEZ_DOCS_URL,
  EQUITEEZ_PRIVACY_URL,
  EQUITEEZ_TERMS_URL,
} from "~/consts/links";
import { textResponse } from "~/lib/utils/siteFiles";
import { llmsTxt } from "~/lib/utils/sitePages";

const MORE = [
  {
    description: "Guides and details on how Equiteez works.",
    name: "Documentation",
    url: EQUITEEZ_DOCS_URL,
  },
  { description: "Terms of service.", name: "Terms", url: EQUITEEZ_TERMS_URL },
  {
    description: "How Equiteez handles personal data.",
    name: "Privacy policy",
    url: EQUITEEZ_PRIVACY_URL,
  },
];

export const loader = ({ request }: LoaderFunctionArgs) =>
  textResponse(request, llmsTxt(MORE), "text/plain");
