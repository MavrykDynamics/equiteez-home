import { redirect } from "@remix-run/cloudflare";

// /solutions was retired with the v3 site; keep old links working.
export const loader = () => redirect("/tokenize", 301);
