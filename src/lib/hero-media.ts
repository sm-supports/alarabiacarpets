/**
 * Home hero's loop (public/video/, made by scripts/encode-hero-video.sh; source and licence in
 * docs/media-credits.md). The names carry the source clip's hash and /video/* is served
 * immutable, so a new clip or a changed cut gets new names here. Import-free, for client
 * components.
 *
 * "wide" is from md (768px) up, behind the hero's text under a cream veil. "band" is below md:
 * the whole frame, sharp, as a full-width band at the top of the hero with nothing over it (the
 * owner, 2026-12-01). The posters are the loop's first frame and are the page's LCP element:
 * they are in the static HTML, the video only arrives after load.
 */
const BASE = "/video/hero-8b931dff";

export const HERO_POSTER = {
  wide: `${BASE}-wide.webp`,
  band: `${BASE}-band.webp`,
} as const;

export const HERO_VIDEO = {
  wide: [`${BASE}-wide.webm`, `${BASE}-wide.mp4`],
  band: [`${BASE}-band.webm`, `${BASE}-band.mp4`],
} as const;

/** The band's frame, the source's 2048x1080. Its box has this ratio, so nothing is cropped. */
export const HERO_BAND_SIZE = { width: 960, height: 506 } as const;

/** The breakpoint between the two cuts: Tailwind's md, as in the poster's <source media>. */
export const HERO_WIDE_QUERY = "(min-width: 768px)";
