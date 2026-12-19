import { redirect, type LoaderFunctionArgs } from "@remix-run/cloudflare";

// /solutions was retired with the v3 site; keep old links working, with
// their query string (`?ref=`, UTM tags).
export const loader = ({ request }: LoaderFunctionArgs) =>
  redirect(`/tokenize${new URL(request.url).search}`, 301);
