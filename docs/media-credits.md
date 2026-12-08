# Media credits

Stock media used on the site, with where it came from and its licence. Keep this file out of
`public/` (it would be deployed).

## Home hero background video, from md (landscape)

- Files: `public/video/hero-8b931dff-wide.{webm,mp4,webp}`
- Source: "Woman Fixing a Throw Pillows on a Sofa" by cottonbro studio, Pexels video 7407016,
  https://www.pexels.com/video/woman-fixing-a-throw-pillows-on-a-sofa-7407016/
  (downloaded 2026-11-24 as the 2048×1080 25 fps rendition; sha256 `8b931dff…f6416d`).
- Licence: Pexels licence, https://www.pexels.com/license/. Free to use and modify
  commercially, no attribution required. Don't imply the person shown endorses the business,
  don't show them in a bad light, and don't resell or redistribute the unaltered clip.
- Owner's choice (2026-11-24): use the clip as it is, including the stretch where the
  woman's face shows.
- Edit: source 0–18.5 s, the last 1 s dissolved into the first so it loops (17.5 s), audio
  removed. Wide is 1280×676 with a light blur. The poster is the loop's first frame. Made with
  `scripts/encode-hero-video.sh`. (A 3:4 phone crop and, from 2026-12-01 to 2026-12-08, a
  960×506 phone band were cut from this clip too; both are retired.)

## Home hero background video, phones (portrait)

- Files: `public/video/hero-94ecae33-tall.{webm,mp4,webp}`
- Source: "Person Placing Cushion On A Sofa" by Artem Podrez, Pexels video 6801512,
  https://www.pexels.com/video/person-placing-cushion-on-a-sofa-6801512/
  (downloaded 2026-12-08 as the 1080×1920 30 fps rendition; sha256 `94ecae337355e395…`).
- Licence: Pexels licence, as above.
- Owner's choice (2026-12-08): a 9:16 clip as the phone hero's background, matching the desktop
  clip's look.
- Edit: the whole clip (0–7.86 s) at 25 fps, the last 1 s dissolved into the first so it loops
  (6.9 s), audio removed, scaled to 720×1280, no blur. The poster is the loop's first frame.
  Made with `START=0 END=7.86 bash scripts/encode-hero-video.sh … tall`.

## Client logos

- `public/logos/logo1–14.webp` are the clients' own logos, supplied by the owner.
- `public/logos/hero/` holds the same logos with their empty margins trimmed (2026-12-01), for
  the strip in Home's hero (`HeroLogos.tsx`).
