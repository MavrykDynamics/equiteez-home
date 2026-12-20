import type { LoaderFunctionArgs } from "@remix-run/cloudflare";

import { textResponse } from "~/lib/utils/siteFiles";
import { robotsTxt } from "~/lib/utils/sitePages";

export const loader = ({ request }: LoaderFunctionArgs) =>
  textResponse(request, robotsTxt(), "text/plain");
