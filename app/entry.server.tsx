/**
 * By default, Remix will handle generating the HTTP Response for you.
 * You are free to delete this file if you'd like to, but if you ever want it revealed again, you can run `npx remix reveal` ✨
 * For more information, see https://remix.run/file-conventions/entry.server
 */

import type { AppLoadContext, EntryContext } from "@remix-run/cloudflare";
import { RemixServer } from "@remix-run/react";
import { isbot } from "isbot";
import { renderToReadableStream } from "react-dom/server";

import { NonceContext } from "~/lib/utils/nonce";
import { isProductionHost } from "~/lib/utils/sitePages";
import {
  contentSecurityPolicy,
  createNonce,
  SECURITY_HEADERS,
} from "~/lib/utils/securityHeaders";

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext,
  // This is ignored so we can keep it in the template for visibility.  Feel
  // free to delete this parameter in your app if you're not using it!
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  loadContext: AppLoadContext
) {
  // One nonce per response, for Remix's inline scripts (root.tsx reads it).
  const nonce = createNonce();

  const body = await renderToReadableStream(
    <NonceContext.Provider value={nonce}>
      <RemixServer context={remixContext} nonce={nonce} url={request.url} />
    </NonceContext.Provider>,
    {
      nonce,
      signal: request.signal,
      onError(error: unknown) {
        // Log streaming rendering errors from inside the shell
        console.error(error);
        responseStatusCode = 500;
      },
    }
  );

  if (isbot(request.headers.get("user-agent") || "")) {
    await body.allReady;
  }

  responseHeaders.set("Content-Type", "text/html");
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    responseHeaders.set(name, value);
  }
  responseHeaders.set(
    "Content-Security-Policy-Report-Only",
    contentSecurityPolicy(nonce)
  );
  // Previews (*.pages.dev) and local dev must never show up in search.
  if (!isProductionHost(new URL(request.url).hostname)) {
    responseHeaders.set("X-Robots-Tag", "noindex");
  }

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}
