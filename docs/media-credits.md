# Media credits

Stock media used on the site, with where it came from and its licence. Keep this file out of
`public/` (it would be deployed).

## Home hero background video

- Files: `public/video/hero-8b931dff-{wide,band}.{webm,mp4,webp}`
- Source: "Woman Fixing a Throw Pillows on a Sofa" by cottonbro studio, Pexels video 7407016,
  https://www.pexels.com/video/woman-fixing-a-throw-pillows-on-a-sofa-7407016/
  (downloaded 2026-11-24 as the 2048×1080 25 fps rendition; sha256 `8b931dff…f6416d`).
- Licence: Pexels licence, https://www.pexels.com/license/. Free to use and modify
  commercially, no attribution required. Don't imply the person shown endorses the business,
  don't show them in a bad light, and don't resell or redistribute the unaltered clip.
- Owner's choice (2026-11-24): use the clip as it is, including the stretch where the
  woman's face shows.
- Edit: source 0–18.5 s, the last 1 s dissolved into the first so it loops (17.5 s), audio
  removed. Wide is 1280×676 with a light blur. Band (phones, 2026-12-01, replacing a 3:4 phone
  crop) is the whole frame at 960×506, no blur; the source was downloaded again that day and
  matched the same sha256. Posters are the loop's first frame. Made with
  `scripts/encode-hero-video.sh`.

## Client logos

- `public/logos/logo1–14.webp` are the clients' own logos, supplied by the owner.
- `public/logos/hero/` holds the same logos with their empty margins trimmed (2026-12-01), for
  the strip in Home's hero (`HeroLogos.tsx`).
