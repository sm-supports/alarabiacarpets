"use client";

import { useEffect } from "react";
import { isFramed, openFormOnSite, outsideFrame } from "@/lib/framed";

/**
 * Inside SM Supports' frame (lib/framed.ts), what reaches the business opens the real
 * site in a new tab, and so does an address that refuses frames:
 *
 * - a WhatsApp, Call or email link opens this page on the real site, where the visit
 *   and the tap are counted (nothing is counted inside the frame);
 * - a link to /api or to a file opens it as it is (public/_headers refuses both in a frame);
 * - Send on the contact form opens this page's form on the real site. Nothing is sent
 *   from the frame, and what was typed stays behind: it never goes in a URL.
 *
 * Browsing stays in the frame. The listeners sit on window in the capture phase, ahead of
 * React's, so a link's own handler (tracking, tap feedback) and the form's never run.
 * The sandbox on SM Supports' iframe has allow-popups-to-escape-sandbox, so the new tab
 * is an ordinary one. Outside a frame this does nothing. Renders nothing.
 */
export default function FrameGuard() {
  useEffect(() => {
    if (!isFramed()) return;
    const leave = (event: Event, url: string) => {
      event.preventDefault();
      event.stopPropagation();
      window.open(url, "_blank", "noopener");
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const url = link && outsideFrame(link.getAttribute("href") ?? "", window.location.href);
      if (url) leave(event, url);
    };
    // The contact form is the site's only form. Its panel buttons that mean Send call
    // press() directly, without a submit; ContactSection checks the frame there too.
    const onSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      event.stopPropagation();
      openFormOnSite();
    };
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
    };
  }, []);
  return null;
}
