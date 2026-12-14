# PRD: a more premium alarabiacarpets.com

| | |
|---|---|
| Status | Draft for the owner's review |
| Date | 2026-12-14 |
| Scope | The whole site, English and Arabic, phone first |
| Builds on | `design.md` (brand system and components), `docs/mobile-audit/` (mobile redesign, released 2026-11-23) |
| Source | "the neuroscience behind apps that feel 10x better than others", Wyatt Feaster, YouTube (`3FVsOGv_HfA`), 7 min |

## 1. Summary

The site works: it is fast, it passes its SEO checks, and it sends people to WhatsApp. What
it does not yet do is *feel* like the showroom. Visitors judge a furnishing company the way
they judge a fabric, by small details, and today a few small details tell them "template"
rather than "premium".

This PRD applies five principles from the video to our own pages, colours and fonts. It
adds no new brand: Deep Forest, Rich Gold, Sage Teal, Playfair Display and Poppins (El Messiri
and Tajawal in Arabic) stay exactly as they are. Most of the work is taking things away,
making the rest consistent, and telling visitors what happens after they ask for a quote.

The work comes in three releases:

- **P0, quick wins.** Six fixes that need nothing from the owner. One release.
- **P1, trust and freshness.** A "what happens next" timeline, better photos, recent
  projects. Each needs facts or photos from the owner.
- **P2, polish and cadence.** Seasonal moments, motion and type details, and a monthly
  rhythm of new content.

## 2. Goals and non-goals

**Goals**

1. A phone visitor from a Google ad feels "this is a serious, high-end company" within the
   first screen.
2. Fewer, clearer choices on every screen, with one obvious next step.
3. No silent waits: the visitor always knows what happens next and roughly when.
4. The site visibly changes over the year, with real work, so returning visitors and
   Google see a living business.
5. Quote requests (`whatsapp_click`, `generate_lead`) go up, or at least don't go down.

**Non-goals**

- No rebrand: no new colours, logo, fonts or voice.
- No sounds, background music or autoplaying audio. A website's "door thunk" is its
  imagery, type and motion, not noise.
- No new pages, routes or URL changes; no change to the CTA vocabulary in `design.md`.
- No fake signals: no invented reviews, counters, "only 2 left" or stock photos passed off
  as our projects.

## 3. The five principles, translated for a showroom site

| # | Principle (from the video) | What it means | On our site |
|---|---|---|---|
| 1 | **Crossmodal perception.** People judge quality from tiny sensory details: a car door's heavy thunk, a louder chip crunch | Small details stand in for the quality you can't see | Photo quality is our "fabric thickness". Clipped chips, grey placeholders and cold greys are the "flimsy zip" |
| 2 | **Habituation.** The brain stops noticing what never changes; fresh things feel alive | A site that never changes reads as a business that has stopped | Dated recent projects, seasonal touches and new guides, all real |
| 3 | **Predictive processing.** Being right about what happens next feels effortless; surprises feel broken | Use familiar patterns. An icon must do what it suggests | A play icon must play something. Pages of one kind open the same way |
| 4 | **Occupied vs unoccupied time.** A wait you understand feels shorter | Show progress and what comes next | The real wait is the quote, so show the steps and honest times. Photos load into a warm tone, not a blank box |
| 5 | **Hick's law.** Fewer choices feel calmer and more luxurious | One primary action per screen; hide what most people don't need | One button per section, and no screen asking the same thing twice |

## 4. Brand foundation (fixed)

| Element | Value | Rule in this PRD |
|---|---|---|
| Deep Forest | `#0A2A1F` | Unchanged. Headings, primary buttons, dark bands |
| Rich Gold | `#C5A572` | Unchanged. Accents on forest; on light backgrounds only as decoration (see 7.2) |
| Sage Teal | `#4D7C6F` | Unchanged. Badges, secondary accents |
| Display font | Playfair Display (EN), El Messiri (AR) | Unchanged; used at 20px and above (P2) |
| Body font | Poppins (EN), Tajawal (AR) | Unchanged |
| CTA labels | `design.md` → CTA vocabulary | Unchanged |
| Voice | Professional, confident, clear; Gulf-blend Arabic | Unchanged |

What changes is the **supporting** palette: the cool Apple greys become warm neutrals that
belong with cream, gold and wood (section 7).

## 5. Today's site against each principle

Checked on production on 2026-12-14 at 375px (phone) and 1280px (desktop), `?lang=en`.
Screenshots are in `docs/premium/before/`.

### 5.1 Crossmodal: details that cost us quality points

| Finding | Evidence |
|---|---|
| Home's first product showcase, "Luxury Carpets: Comfort Beneath Your Feet", shows a dim photo of a patterned carpet in an empty room. It is the first product image a visitor sees | `desktop-carpet-showcase.jpg` |
| At 1280px the Majlis showcase's chip row is cut off mid-word ("Traditional Craftsm…"): 621px of chips in a 544px box with a hidden scrollbar | `desktop-majlis-chips-cut.jpg` |
| On `/products` the price chips sit on top of the category photos and cover a third of them on phones | `phone-products-tiles.jpg` |
| Photos load into a flat grey box (`.cat-media` is `#F5F5F5`) or an empty one (product slides), then pop in | Measured in the browser |
| The neutrals are cool and blue-tinted: `--secondary`, `--muted` and `--border` use hue 240, and about 180 class uses of Tailwind `neutral-*` / `gray-*`. They sit next to a cream video veil, gold and wood | `src/index.css`, `tailwind.config.ts` |
| Category tile titles are Playfair at 14px. Its thin strokes are made for large sizes and look spindly this small on a phone | `phone-products-tiles.jpg` |
| `--accent-foreground` is white on gold: 2.33:1. Unused on pages today, but the first component that uses it fails contrast | `src/index.css` |

### 5.2 Habituation: nothing on the site changes

- Home is the same every week of the year: no dated recent work, no seasonal touch, and
  no link to the 19 guides.
- The client-logo strip is the only thing that moves, and moving isn't the same as new.

### 5.3 Predictive processing: small surprises

| Finding | Evidence |
|---|---|
| The hero's "Our Services" link carries a **Play** icon (▷), so it promises a video, but it opens a page. On phones and desktop | `phone-home-hero.jpg`, `desktop-home-hero.jpg` |
| Product pages open with a photo; category and service pages open with a text-only forest band, and on phones show no picture in the first screen. 10 of 15 services have a real photo, but it sits below the band. The 5 categories have one too (`heroImage`), shown on Home and `/products` but not on the category page itself | `phone-service-header.jpg` |

### 5.4 Occupied time: waits nobody explains

- The form already explains its own wait well (checking, sending, "still sending", sent
  with a REF). The site's **real** wait is after that: getting a reply, a site visit and a
  quote. No page says what happens after you message, or how long it takes. The Sent panel
  says "We'll reply to {email}" with no time.
- Photos appear late in blank or grey boxes (5.1).

### 5.5 Hick's law: too many equal choices

| Finding | Evidence |
|---|---|
| Each Home showcase offers two equal buttons, "View Range" and "Get a Free Quote", so the visitor has to choose | `desktop-carpet-showcase.jpg` |
| A phone's first screen on a service or category page shows the same action twice: the gold "Get a free quote on WhatsApp" and the action bar's "Get a Free Quote" | `phone-service-header.jpg` |
| Desktop Home has 12 WhatsApp links (6 in the page body). The header, the green WhatsApp pill and the Tawk bubble all sit in view at once | Counted in the browser |

## 6. Requirements

Each requirement applies in English and Arabic. New text goes in `src/i18n/en.ts` / `ar.ts`
(or the `.client.ts` files for client components). IDs are for reference in commits.

### P0: quick wins (one release, nothing needed from the owner)

**PR-01 · The hero link stops promising a video** *(predictive)*
- Replace the `Play` icon on the hero's "Our Services" link (`src/components/HeroSection.tsx`)
  with `ArrowRight`, with `rtl:-scale-x-100` in Arabic.
- Add a rule to `scripts/check-consistency.mjs`: the Play icon only on controls that play
  media.
- *Done when:* no link in `out/` that opens a page carries the Play icon.

**PR-02 · No clipped chips, anywhere** *(crossmodal)*
- The showcase feature chips (`src/components/ProductsSection.tsx`, the
  `overflow-x-auto scrollbar-hide` row) wrap to a second line instead of scrolling out of
  sight.
- *Done when:* at 320, 360, 390, 768, 1024, 1280 and 1440px, no element in `<main>` is wider
  than its box, except the intended swipe strips (logo strip, galleries, tile tracks). Add
  this to `scripts/audit-mobile.mjs` so it stays true.

**PR-03 · Photos arrive into their own colour** *(crossmodal, occupied time)*
- `scripts/build-card-images.mjs` already runs sharp over every catalogue photo. It also
  records each photo's dominant colour (`sharp().stats().dominant`) in
  `src/data/image-manifest.json`.
- `cardImage` / `fullImage` (`src/lib/card-image.ts`) return it, and the media box uses it
  as its background, so a carpet photo loads into its own warm tone instead of grey.
- *Done when:* every catalogue photo slot has a background drawn from its photo, CLS is
  unchanged, and every page still passes `check-text-ratio` (the colour adds about 30 bytes
  per photo, so check the pages near the 10% floor first).

**PR-04 · Warm neutrals** *(crossmodal)*
- Replace the cool greys with the warm set in section 7: page background, section
  background, dividers, field borders and secondary text.
- Two places: the CSS variables in `src/index.css` (`--background`, `--secondary`,
  `--muted`, `--muted-foreground`, `--border`, `--input`), and a warm scale under Tailwind's
  `neutral` and `gray` keys in `tailwind.config.ts`, so the ~180 existing classes change
  colour without touching components.
- Update `design.md`'s neutral and semantic tables. They still list Apple greys and iOS
  status colours the code no longer uses.
- *Done when:* every text pair in section 7.2 meets its contrast target, and the owner has
  approved the shades on a preview.

**PR-05 · Prices beside photos, not on them** *(crossmodal, Hick's)*
- On `/products` the category tile's price chip (`.cat-price`) moves from over the photo to
  the tile body, under the title, where product tiles already show theirs (`.pc-price`).
- *Done when:* no text sits on a category photo on phones, and the price is still in the
  static HTML.

**PR-06 · One primary action per section** *(Hick's)*
- Each Home showcase keeps one `.cta` button ("View Range") and turns "Get a Free Quote"
  into a quiet text link with the gold underline already used by the phone hero
  (`.hero-cta-2`).
- The label stays `nav.getFreeQuote`, and the link still goes through `WhatsAppLink` with
  its `source`, so tracking is unchanged.
- *Done when:* no section on Home shows two filled or outlined buttons side by side.

**PR-07 · Gold never carries white text** *(crossmodal)*
- `--accent-foreground` becomes Deep Forest (6.6:1 on gold).
- *Done when:* no white-on-gold pair exists in tokens or components.

### P1: trust and freshness (needs facts or photos from the owner)

**PR-10 · "What happens next", with honest times** *(occupied time, predictive)*
- Four short steps, each with a time **the owner confirms** and can keep every week:
  1. **Send sizes and photos on WhatsApp.** We reply within *[owner to confirm]* during
     opening hours (8:00 AM to 10:00 PM, every day).
  2. **Free site visit and measurement.** Usually within *[owner to confirm]*.
  3. **Your written quote.** Within *[owner to confirm]* of the visit.
  4. **Delivery and installation.** Typically *[owner to confirm, per category]*.
- **Where:**
  - Home: merged into "The Al Arabia Difference" section, not as a new section (Hick's).
  - Service and category pages, after the header.
  - `/contact`.
  - The Sent panel's next-step line (`formStates.sentNext`).
- Built as static HTML, an ordered list with a quiet number per step and no icons in
  buttons. It also needs a phone layout that doesn't lengthen pages much.
- *Done when:* the owner has confirmed every time in writing, the steps read the same in
  both languages, and the pages still pass `check-text-ratio` and `check-arabic` (numbers
  match).

**PR-11 · A photo upgrade, worst first** *(crossmodal)*
- A one-page photo brief for the owner's team or a photographer:
  - **Light.** Daylight, lights on, no flash.
  - **Three shots per job.** The room wide, the piece mid, and a macro close-up of pile,
    weave or grain, which is the texture people judge by.
  - **Framing.** The same 4:3 framing per category, straight verticals, rooms tidied.
- Real projects only: no watermarks and no third-party renders, the `CLAUDE.md` rule.
  Ask the client's permission for interiors.
- **Order of replacement:**
  1. Home's three showcase photos (carpet first).
  2. The five category tiles.
  3. The product pages with the most Ads traffic (from GA4).
- New files get new names (the cache rule in `CLAUDE.md`). `scripts/build-card-images.mjs`
  makes the sized copies.
- *Done when:* every Home and category photo has been replaced with a photo that meets the
  brief.

**PR-12 · Recent projects** *(habituation)*
- A new data file, `src/data/projects.ts`, with an Arabic overlay in `src/data/ar/`. Each
  project has:
  - the month and year;
  - the area (e.g. "West Bay"), never a client's name without their permission;
  - its category, and the product or service it links to;
  - one to three real photos with alt text.
- **Where it shows:**
  - Home shows the newest four to six, as a horizontal strip on phones and a grid from md.
  - Category and service pages show their own latest two.
- The block hides itself once its newest project is more than 6 months old: a stale
  "recent" section is worse than none.
- The project links also strengthen the keyword pages' internal links
  (`check-internal-links`).
- *Done when:* at least four real projects are live, and the owner has agreed a monthly
  update (two to four projects).

**PR-13 · A real photo in the first screen on phones** *(predictive)*
- Service and category pages with a real photo show it inside or just below the header band,
  so it is visible without scrolling on a 390 × 844 phone:
  - the 10 services with a `heroImage`, which `ServiceView.tsx` shows today below the band;
  - the 5 categories, whose `heroImage` the category page (`CategoryLanding.tsx`) doesn't show
    at all yet.
- Pages without one, like `/services/event-carpet`, stay text-only, as `CLAUDE.md`
  requires.
- The photo becomes the page's LCP element: `fullImagePath`, `fetchpriority="high"`, at most
  two high-priority images per page (`check-page-weight`).
- *Done when:* the photo is in the first screen at 390 × 844, and field LCP at p75 on phones
  (`WebVitals` → GA4) is no more than 10% worse for those pages after 28 days.

### P2: polish and cadence

**PR-20 · Seasonal moments** *(habituation)*
- **Dates:** Qatar National Day (18 December), Ramadan and the two Eids.
- **What changes:** the hero badge line and one accent, in brand colours only, with wording
  the owner approves.
- **How:** the dates sit in a small data file. The change appears after hydration, in a
  badge whose size doesn't change (no layout shift), or comes from a scheduled rebuild.
- The h1, the titles and the structured data never change with the season.
- *Done when:* a full year's calendar is in the file and each moment switches itself on and
  off.

**PR-21 · One motion language** *(crossmodal, predictive)*
- Use the tokens already in `design.md`, everywhere and nothing else:
  - **Press:** scale 0.98 for 120ms.
  - **Hover lift on cards:** −2px plus the next shadow step, 200ms `ease-out-quart`.
  - **Image zoom on hover:** 1.03, desktop only.
  - **Reveals:** 500ms `ease-out-expo`.
- No bounce on content, and reduced motion turns all of it off.
- *Done when:* a sweep of `src/components` finds no other timings or curves.

**PR-22 · Type details** *(crossmodal)*
- **Prices:** tabular lining figures (`font-variant-numeric: tabular-nums lining-nums`).
- **Display fonts at 20px and up:** Playfair and El Messiri only from 20px; smaller titles
  (category tiles) use Poppins or Tajawal semibold. The owner approves this on a preview.
- **Small uppercase labels:** one letter-spacing value (0.12em).
- **Headings:** `text-wrap: balance`.
- **Punctuation:** curly quotes and proper dashes in copy.
- *Done when:* no Playfair or El Messiri renders below 20px in `<main>`.

**PR-23 · A haptic tick on Android (experiment)** *(crossmodal)*
- `navigator.vibrate(12)` once when the form is sent, only where supported (Android
  Chrome; iPhones ignore it). Never on scroll, page load or ordinary taps.
- Kept only if the owner likes it on a real phone.

**PR-24 · New guides get noticed** *(habituation)*
- Guides published in the last 30 days carry a "New" label on `/guides`.
- Home links to the newest guide in one line inside an existing section.
- *Done when:* the label appears and disappears by date with no manual step.

**PR-25 · One radius and shadow scale** *(crossmodal)*
- **Radius:** 12px tiles, 16px cards, 24px large media.
- **Shadows:** three steps (rest, hover, overlay), warm-tinted.
- **Icons:** 1.5px stroke everywhere.
- *Done when:* a sweep finds no other radius or shadow values in components.

## 7. Design tokens

### 7.1 Warm neutrals (proposed, PR-04)

| Token | Proposed | Replaces | Use |
|---|---|---|---|
| Ivory | `#FAF8F4` | Snow `#FAFAFA` | Page background |
| Sand | `#F1ECE3` | Light Gray `#F5F5F7` | Alternate section background, chips |
| Hairline | `#E3DCCF` | Border Gray `#D2D2D7` | Decorative dividers only |
| Field line | `#8F8679` | (none) | Input and control borders (needs 3:1) |
| Warm Stone | `#6E665C` | Stone Gray `#86868B`, muted `#67676F` | Secondary text, captions |
| Ink | `#2A2723` | Near Black `#1D1D1F` | Body text (headings stay Deep Forest) |

### 7.2 Contrast (computed, WCAG 2.2)

| Foreground on background | Ratio | Target | Result |
|---|---|---|---|
| Ink `#2A2723` on Ivory | 14.01 | 4.5 | Pass |
| Deep Forest on Ivory / Sand / white | 14.52 / 13.09 / 15.40 | 4.5 | Pass |
| Warm Stone `#6E665C` on Ivory / Sand / white | 5.32 / 4.80 / 5.65 | 4.5 | Pass |
| Field line `#8F8679` on Ivory / white | 3.38 / 3.59 | 3.0 (non-text) | Pass |
| Field line on Sand | 3.05 | 3.0 | Pass, narrowly. Fields sit on Ivory or white |
| Hairline `#E3DCCF` on Ivory | 1.29 | none | Decoration only; never a field border |
| Deep Forest on Gold | 6.60 | 4.5 | Pass. Text on gold is always Deep Forest |
| White on Gold | 2.33 | 4.5 | **Fail.** Never used (PR-07) |
| Gold `#C5A572` on Ivory | 2.20 | 3.0 | **Fail.** Gold on light is ornament only (rules, flourishes) |
| Gold 700 `#8C6F42` on Ivory / white | 4.43 / 4.70 | 4.5 | Fails on Ivory. Large text (24px+) only on Ivory |
| Gold 800 `#675230` on Ivory / Sand | 7.00 / 6.31 | 4.5 | Pass. The gold for small text on light |
| Sage Teal on Ivory / white | 4.47 / 4.74 | 4.5 | Fails on Ivory. Teal 600 `#3E6459` for small text (6.24) |
| Deep Forest on Teal 100 (badges) | 11.59 | 4.5 | Pass |
| Red 800 on Red 100 (failure badge) | 6.80 | 4.5 | Pass |
| *Today:* Stone Gray `#86868B` on Snow | 3.47 | 4.5 | **Fail.** In `design.md`, retired by 7.1 |

### 7.3 Status colours

The code already uses Teal 100 with Deep Forest for good news and Red 100 with Red 800 for
failures (`.sp-badge`, `.sp-badge-fail`). `design.md` still lists iOS green, orange and red;
it is updated to match the code. No new status colours.

### 7.4 Radius, elevation, motion

- **Radius:** 12 / 16 / 24 (PR-25).
- **Elevation:** rest `0 1px 2px rgb(42 39 35 / .06)`, hover `0 8px 24px rgb(42 39 35 / .10)`,
  overlay `0 16px 48px rgb(42 39 35 / .16)`. Warm-tinted, never pure black.
- **Motion:** the existing tokens in `design.md` (`--ease-out-expo`, `--ease-out-quart`,
  150 / 300 / 500ms), applied as in PR-21.

### 7.5 Type

- **English:** Playfair Display from 20px; Poppins 400 / 500 / 600 for everything else.
- **Arabic:** El Messiri from 20px; Tajawal for everything else, with Arabic line heights as
  in `design.md` (1.9 body).
- **Prices:** tabular lining figures. Digits stay Western in both languages.

## 8. Guardrails (must not break)

From `CLAUDE.md`; every release runs `npm run check` and the audits.

- **Headings:** one `<h1>` per page, with no skipped levels.
- **Text ratio:** at or above 10% text-to-HTML on every page.
- **Page weight:** hydration data under 90 KB, at most two high-priority images, and no
  full-size catalogue photo.
- **Home LCP:** the hero poster stays the LCP element; the video is unchanged.
- **Phones:** nothing floats except the action bar; no toasts; every state is a
  `StatePanel`.
- **Tap targets:** 44px on phones, and 16px inputs (`audit-mobile --strict`).
- **CTAs:** the vocabulary and icons are unchanged (`check-consistency`). WhatsApp goes
  through `WhatsAppLink` with a `source`; calls through `CallLink`.
- **Motion:** reduced motion turns off every animation.
- **Content:** real photos and real facts only. A time we show is a promise.
- **Languages:** both languages in the same release; Arabic numbers match English
  (`check-arabic`).

## 9. Success metrics

Measured in GA4, 28 days before each release against 28 days after. Ads campaigns and
budgets should be steady across the window, or the comparison is noted as unreliable.

| Metric | Source | Target |
|---|---|---|
| WhatsApp taps per session | `whatsapp_click` / sessions | Up; never down by more than 5% |
| Form leads per session | `generate_lead` / sessions | Up |
| Engaged-session rate on Ads landings | GA4, sessions with medium `cpc` | Up |
| Home engagement time | GA4 | Up |
| LCP / INP / CLS at p75, phones | `WebVitals` → GA4 | ≤ 2.5s / ≤ 200ms / ≤ 0.1, and no worse than before |

A release that lowers WhatsApp taps per session by more than 5%, or breaks a Core Web Vital
threshold, is rolled back and looked at again.

## 10. Rollout

| Phase | Contains | Needs from the owner | Release |
|---|---|---|---|
| 1 | PR-01 to PR-07 | Approve the warm neutrals on the preview | One preview, then production |
| 2 | PR-10, PR-13, then PR-11 and PR-12 as photos arrive | The step times; photos; the first four projects | PR-10 and PR-13 together; photos and projects as they come |
| 3 | PR-20 to PR-25 | Seasonal wording; a yes or no on the haptic and on small Playfair | One release, then monthly content |

Each phase gets a preview URL and the owner's OK before production (`npm run deploy` from
`main`), as with the mobile redesign.

## 11. What the owner needs to provide

1. **Times you can keep every week:** reply time on WhatsApp during opening hours, how
   soon a site visit happens, how soon the written quote follows, and typical installation
   lead time per category (PR-10).
2. **Photos:** your team's, following the brief, or a photographer's day. Start with
   Home's three showcases (PR-11).
3. **Two to four recent projects a month,** with the area, the category and the photos
   (PR-12).
4. **Wording** for National Day, Ramadan and Eid (PR-20).

## 12. Open questions

1. **The duplicate quote button on phones.** Service and category pages show "Get a free
   quote on WhatsApp" in the header and "Get a Free Quote" in the action bar on the same
   screen. Keep both (today), or test hiding the header's on phones for 28 days?
2. **Three contact options on desktop.** The header's "Get Quote", the green WhatsApp pill
   and the Tawk chat bubble are all in view. Keep all three, or drop the pill from md?
3. **Small Playfair.** Move titles under 20px to Poppins (PR-22)? It reads better, but it
   changes the look of the tiles.
4. **Photography.** Use your team's phones with the brief, or book a photographer for one
   day of the best recent jobs?

## Appendix: evidence

| File | Shows |
|---|---|
| `before/phone-home-hero.jpg` | Phone hero: the Play icon on "Our Services" |
| `before/desktop-home-hero.jpg` | Desktop hero: the Play icon; header, pill and Tawk bubble in view together |
| `before/desktop-carpet-showcase.jpg` | Home's first showcase photo; two equal buttons |
| `before/desktop-majlis-chips-cut.jpg` | "Traditional Craftsm…" cut off at 1280px |
| `before/phone-products-tiles.jpg` | Price chips over category photos; Playfair at 14px |
| `before/phone-service-header.jpg` | Text-only first screen; the quote action twice |
