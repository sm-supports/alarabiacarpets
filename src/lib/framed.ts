/**
 * True when this page is showing inside a frame on another page.
 *
 * One site may frame us: SM Supports' Projects page, which shows the live site as a
 * preview (public/_headers). Someone looking at that preview is not a visitor of ours, so
 * a framed page loads no gtag.js and no Tawk and sends no event (lib/analytics.ts,
 * lib/tawk.ts). The two inline scripts in ThirdPartyScripts repeat this test in their own
 * text, because they can't import it. No imports here, so any client component can use it.
 */
export function isFramed(): boolean {
  return typeof window !== "undefined" && window.self !== window.top;
}

/**
 * Opens this page's contact form on the real site in a new tab: what Send does inside a
 * frame (FrameGuard, and ContactSection's press for the panel buttons that mean Send).
 * Nothing typed goes with it: it never goes in a URL.
 */
export function openFormOnSite(): void {
  const url = new URL(window.location.href);
  url.hash = "contact-form";
  window.open(url.href, "_blank", "noopener");
}

/** Closed to every frame (public/_headers, functions/api/_middleware.ts): /api, and any file. */
const CLOSED = /^\/api(\/|$)|\.(?!html?$)[a-z0-9]+$/i;

/**
 * Where a click on `href` goes when the page at `page` is framed, or null to let it happen
 * in the frame. FrameGuard opens the answer in a new tab, outside the frame.
 *
 * - WhatsApp, Call and email reach the business, and nothing is counted inside the frame:
 *   they open `page` itself on the real site, where the visit and the tap are counted.
 * - /api and files refuse every frame: they open as they are.
 * - Everything else, the other pages and in-page anchors, stays in the frame.
 */
export function outsideFrame(href: string, page: string): string | null {
  let url: URL;
  try {
    url = new URL(href, page);
  } catch {
    return null;
  }
  const here = new URL(page);
  if (url.protocol === "tel:" || url.protocol === "mailto:") return here.href;
  if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") return here.href;
  if (url.origin === here.origin && CLOSED.test(url.pathname)) return url.href;
  return null;
}
