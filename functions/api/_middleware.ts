/**
 * Nothing under /api may be shown inside a frame, on any site.
 *
 * The public pages allow one framer, SM Supports' Projects page (public/_headers). That
 * file never reaches a Function's own response, and its rule would reach the 404 page an
 * unknown /api path falls through to, so every response under /api gets the closed pair
 * here: a new endpoint is covered without doing anything.
 */
export async function onRequest(context: { next: () => Promise<Response> }): Promise<Response> {
  const response = await context.next();
  // A response from the static assets has immutable headers, so copy it first.
  const closed = new Response(response.body, response);
  closed.headers.set("Content-Security-Policy", "frame-ancestors 'none'");
  closed.headers.set("X-Frame-Options", "DENY");
  return closed;
}
