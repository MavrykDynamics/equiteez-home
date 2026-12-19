import { redirect, type LoaderFunctionArgs } from "@remix-run/cloudflare";

// /enquire was retired with the v3 site; keep old links working, with their
// query string (`?ref=`, UTM tags), landing on the booking form.
export const loader = ({ request }: LoaderFunctionArgs) =>
  redirect(`/tokenize${new URL(request.url).search}#book`, 301);
