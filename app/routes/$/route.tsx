// Any URL no other route matches. Throwing here (rather than Remix finding
// no route at all) means the root loader still runs, so the 404 page gets
// the visitor's cookie choice and the site config like any other page. The
// root ErrorBoundary renders the "Page not found" page.
export const loader = () => {
  throw new Response(null, { status: 404, statusText: "Not Found" });
};

export default function NotFound() {
  return null;
}
