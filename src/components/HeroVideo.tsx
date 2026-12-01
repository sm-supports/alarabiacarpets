"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "@/components/icons";
import { useI18n } from "@/i18n/LocaleProvider";
import { HERO_VIDEO, HERO_WIDE_QUERY } from "@/lib/hero-media";

/**
 * Home hero's loop over the poster HeroSection renders in the static HTML (below md the band at
 * the top of the hero, from md the background behind the text), and the button that stops the
 * hero's motion: this video and the client logos (HeroLogos).
 *
 * Nothing here is in the static HTML, and nothing downloads before the page has loaded: the
 * video is created after the load event and an idle moment, so it never competes with the
 * first paint. It has the poster's box, never a larger one, so its first frame can't become a
 * later LCP than the poster (Chrome reports a new LCP only for a larger element).
 *
 * The visitor sees the poster only when they asked for less motion or less data, on a slow
 * connection (Chromium reports it; Safari doesn't), or when autoplay is refused (iOS Low Power
 * Mode). The button is required by WCAG 2.2.2 (anything moving for over 5 s needs a way to stop
 * it), so it shows whenever the logos move, video or not; with reduced motion nothing moves and
 * there is no button. A pause is remembered in localStorage, sets data-paused on #home (which
 * stops the logos in CSS), and while paused the video isn't downloaded at all. Play is a tap,
 * so it can also start a video whose autoplay was refused.
 */

const PAUSED_KEY = "hero-video-paused";

function readPaused() {
  try {
    return localStorage.getItem(PAUSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writePaused(paused: boolean) {
  try {
    if (paused) localStorage.setItem(PAUSED_KEY, "1");
    else localStorage.removeItem(PAUSED_KEY);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

type Connection = { saveData?: boolean; effectiveType?: string };

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function dataAllowed() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  if (connection?.saveData) return false;
  return !["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
}

/** Runs `go` once the page has loaded and the main thread has a quiet moment. */
function afterLoadAndIdle(go: () => void) {
  let idle: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 3000 });
    else timer = setTimeout(go, 1000);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    window.removeEventListener("load", start);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    clearTimeout(timer);
  };
}

export default function HeroVideo() {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const [sources, setSources] = useState<readonly string[] | null>(null);
  // null until mounted; false when the visitor asked for less motion (nothing moves then).
  const [motion, setMotion] = useState<boolean | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const moving = !reducedMotion();
    setMotion(moving);
    if (!moving) return;
    setUserPaused(readPaused());
    const wide = window.matchMedia(HERO_WIDE_QUERY);
    const pick = () => setSources(wide.matches ? HERO_VIDEO.wide : HERO_VIDEO.band);
    let started = false;
    const cancel = afterLoadAndIdle(() => {
      if (!dataAllowed()) return;
      pick();
      started = true;
    });
    // A phone turned to landscape, or a window resized across md, gets the other cut, as the
    // poster's <picture> does.
    const onChange = () => {
      if (started) pick();
    };
    wide.addEventListener("change", onChange);
    return () => {
      cancel();
      wide.removeEventListener("change", onChange);
    };
  }, []);

  // The logos stop in CSS while #home carries data-paused.
  useEffect(() => {
    document.getElementById("home")?.toggleAttribute("data-paused", userPaused);
  }, [userPaused]);

  // <source> children only take effect on load(): run it when the cut changes.
  useEffect(() => {
    const element = video.current;
    if (!sources || !element) return;
    if (!sources.some((src) => element.currentSrc.endsWith(src))) element.load();
  }, [sources]);

  // Pause while the hero is scrolled away or the tab is hidden; resume on return.
  useEffect(() => {
    const element = video.current;
    if (!sources || !element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(element);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sources]);

  useEffect(() => {
    const element = video.current;
    if (!sources || !element) return;
    if (userPaused || !onScreen || !pageVisible) {
      element.pause();
      return;
    }
    // Set in JavaScript as well: React renders `muted` as a property only, and autoplay
    // policies check the element is muted.
    element.muted = true;
    element.play().catch(() => {
      // Autoplay refused (iOS Low Power Mode) or the file failed: the poster stays.
    });
  }, [sources, userPaused, onScreen, pageVisible]);

  // Called from the click itself, so play() counts as the visitor's gesture.
  const toggle = useCallback(() => {
    const element = video.current;
    if (!userPaused) {
      setUserPaused(true);
      writePaused(true);
      element?.pause();
    } else {
      setUserPaused(false);
      writePaused(false);
      if (element) {
        element.muted = true;
        element.play().catch(() => {});
      }
    }
  }, [userPaused]);

  if (!motion) return null;

  return (
    <>
      {sources && (
        <video
          ref={video}
          className={shown ? "hero-video is-on" : "hero-video"}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload={userPaused ? "none" : "auto"}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setShown(true)}
        >
          {sources.map((src) => (
            <source key={src} src={src} type={src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
          ))}
        </video>
      )}
      <button
        type="button"
        className="hero-pause"
        onClick={toggle}
        aria-label={userPaused ? t.hero.playVideo : t.hero.pauseVideo}
      >
        {userPaused ? <Play /> : <Pause />}
      </button>
    </>
  );
}
