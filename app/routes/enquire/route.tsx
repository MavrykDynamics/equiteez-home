import { redirect } from "@remix-run/cloudflare";

// /enquire was retired with the v3 site; keep old links working.
export const loader = () => redirect("/tokenize#book", 301);
