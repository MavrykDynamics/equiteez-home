import { json, redirect, type ActionFunctionArgs } from "@remix-run/cloudflare";

import {
  sendEnquiry,
  type EnquiryEnv,
} from "~/lib/apis/enquiries/sendEnquiry.server";

/** POST /api/enquiry: every lead form on the site sends here (JSON). */
export async function action({ context, request }: ActionFunctionArgs) {
  if (request.method !== "POST") return json({ status: "retry" }, 405);
  const cloudflare = context.cloudflare;
  const result = await sendEnquiry({
    country: (cloudflare?.cf as { country?: string } | undefined)?.country,
    env: (cloudflare?.env ?? {}) as EnquiryEnv,
    request,
    waitUntil: (work) => cloudflare?.ctx?.waitUntil(work),
  });
  return json(
    { status: result.status },
    { headers: { "Cache-Control": "no-store" }, status: result.httpStatus }
  );
}

/** Nothing to see here: a visit goes home. */
export const loader = () => redirect("/", 303);
