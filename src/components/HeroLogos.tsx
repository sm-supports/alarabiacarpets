/**
 * The clients' logos at the foot of Home's hero, sliding right to left in both languages
 * (the owner, 2026-12-01). It replaced the TrustedBy section below the hero.
 *
 * Both copies of the row are in the static HTML, so the strip moves from the first paint with
 * no JavaScript: the track is two identical sets and slides by one set's width (.hl-* at the
 * end of src/index.css). The first set carries the company names as alt text, which crawlers
 * read; the second is hidden from assistive technology. The pace is a constant speed, one new
 * logo about every 3 s on any screen. Hover pauses it, the hero's pause button stops it
 * (HeroVideo sets data-paused on #home), and with reduced motion it stands still as a row the
 * visitor can swipe.
 */

// public/logos/hero/ holds the logos of public/logos/ with their empty margins cut off (sharp's
// trim, threshold 10, 2026-12-01): the originals are 200x200 squares, and a wide wordmark
// drawn inside one read about 17px tall. Each logo gets the same visual weight: a height for
// the same area (2,600 px² on phones, 5,000 from md), capped by its slot (44x100 and 60x144).
// `w`/`h` are the trimmed files' sizes; `p`/`d` the heights in px on phones and from md.
// Alt text matches what each image shows (checked 2026-11-17). logo8, a green oval "A", is
// unidentified: name it once the owner confirms the client.
const LOGOS = [
  { n: 1, w: 184, h: 200, p: 44, d: 60, alt: "Ezdan Real Estate" },
  { n: 2, w: 200, h: 107, p: 37, d: 52, alt: "Al Khalij Cement Company" },
  { n: 3, w: 200, h: 51, p: 26, d: 36, alt: "Ezdan Mall" },
  { n: 4, w: 160, h: 189, p: 44, d: 60, alt: "Doha Festival City" },
  { n: 5, w: 183, h: 112, p: 40, d: 55, alt: "Enormous Trading and Contracting" },
  { n: 6, w: 168, h: 30, p: 18, d: 26, alt: "Al Muftah Group" },
  { n: 7, w: 190, h: 52, p: 27, d: 37, alt: "Al Anaqh Event Planning" },
  { n: 8, w: 191, h: 95, p: 36, d: 50, alt: "Client logo" },
  { n: 9, w: 152, h: 71, p: 35, d: 48, alt: "Asia Engineering & Services" },
  { n: 10, w: 185, h: 46, p: 25, d: 35, alt: "Grade One" },
  { n: 11, w: 199, h: 44, p: 22, d: 32, alt: "Aquatech for Trading & Contracting" },
  { n: 12, w: 200, h: 110, p: 38, d: 52, alt: "Inworth" },
  { n: 13, w: 195, h: 98, p: 36, d: 50, alt: "New Star Contracting" },
  { n: 14, w: 154, h: 118, p: 44, d: 60, alt: "Petro Guard Offshore Supplies" },
];

function LogoSet({ copy }: { copy?: boolean }) {
  return (
    <ul className="hl-set" aria-hidden={copy || undefined}>
      {LOGOS.map((logo) => (
        <li key={logo.n} className="hl-item">
          <img
            src={`/logos/hero/logo${logo.n}.webp`}
            alt={copy ? "" : logo.alt}
            width={logo.w}
            height={logo.h}
            loading="lazy"
            decoding="async"
            style={{ "--hl-p": `${logo.p}px`, "--hl-d": `${logo.d}px` } as React.CSSProperties}
          />
        </li>
      ))}
    </ul>
  );
}

export default function HeroLogos({ label }: { label: string }) {
  return (
    <div className="hl">
      <p className="hl-label">{label}</p>
      {/* LTR in Arabic too: the keyframes slide the track to the left. */}
      <div className="hl-viewport" dir="ltr">
        <div className="hl-track">
          <LogoSet />
          <LogoSet copy />
        </div>
      </div>
    </div>
  );
}
