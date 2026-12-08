/**
 * Home hero's background loop (public/video/, made by scripts/encode-hero-video.sh; sources and
 * licences in docs/media-credits.md). The names carry the source clip's hash and /video/* is
 * served immutable, so a new clip or a changed cut gets new names here. Import-free, for client
 * components.
 *
 * Both cuts play behind the hero's text. "wide" is from md (768px) up: Pexels 7407016
 * (landscape) under a radial cream veil. "tall" is below md: Pexels 6801512, a 9:16 portrait
 * clip, under a top-down cream veil (the owner, 2026-12-08). The posters are the loop's first
 * frame and are the page's LCP element: they are in the static HTML, the video only arrives
 * after load.
 */
const WIDE = "/video/hero-8b931dff";
const TALL = "/video/hero-94ecae33";

export const HERO_POSTER = {
  wide: `${WIDE}-wide.webp`,
  tall: `${TALL}-tall.webp`,
} as const;

export const HERO_VIDEO = {
  wide: [`${WIDE}-wide.webm`, `${WIDE}-wide.mp4`],
  tall: [`${TALL}-tall.webm`, `${TALL}-tall.mp4`],
} as const;

/** The tall cut's frame (9:16), the size the phone poster declares. */
export const HERO_TALL_SIZE = { width: 720, height: 1280 } as const;

/** The breakpoint between the two cuts: Tailwind's md, as in the poster's <source media>. */
export const HERO_WIDE_QUERY = "(min-width: 768px)";
