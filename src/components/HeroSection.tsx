"use client";

import HeroLogos from "@/components/HeroLogos";
import HeroVideo from "@/components/HeroVideo";
import { ArrowRight } from "@/components/icons";
import { useI18n } from "@/i18n/LocaleProvider";
import { HERO_POSTER, HERO_TALL_SIZE, HERO_WIDE_QUERY } from "@/lib/hero-media";

export default function HeroSection() {
  const { t } = useI18n();

  // The buttons are links to the sections, so they work before hydration (a jump, and
  // the hash in the address bar). Once hydrated they scroll there as they always did,
  // without the hash.
  const scrollToSection = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const section = document.getElementById(id);
    if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="hero">
      {/* The background, in paint order: the loop's first frame as a poster, the loop itself
          once the page has loaded (HeroVideo), then the cream veil that keeps the text's
          contrast (top-down on phones over the portrait cut, radial from md). The poster is the
          page's LCP element, so it stays in the static HTML. It must never fill the whole
          viewport: Chrome ignores a full-viewport image for LCP, and the later video frame
          would take its place. The hero starts below the header's spacer and, on phones, ends at
          the action bar, which prevents that. */}
      <div className="hero-media">
        <picture>
          <source media={HERO_WIDE_QUERY} srcSet={HERO_POSTER.wide} type="image/webp" />
          <img
            src={HERO_POSTER.tall}
            alt=""
            aria-hidden="true"
            width={HERO_TALL_SIZE.width}
            height={HERO_TALL_SIZE.height}
            fetchPriority="high"
            className="hero-poster"
          />
        </picture>
        <HeroVideo />
        <div className="hero-veil" aria-hidden="true" />
      </div>

      {/* Main Content */}
      <div className="hero-body container mx-auto px-4 sm:px-5 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="hero-in inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-8 bg-white/80 md:backdrop-blur-sm border border-gray-200/50 rounded-full shadow-subtle">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gold-500 rounded-full animate-pulse-subtle" />
            <span className="text-xs sm:text-sm font-medium text-gray-700">
              {t.hero.badge}
            </span>
      </div>

          {/* Main Headline - the page's LCP element. It must stay visible from the
              first paint: any fade here makes LCP wait for the animation. */}
          <h1
            className="font-display text-[clamp(1.875rem,8.6vw,2.5rem)] leading-[1.1] sm:text-5xl md:text-6xl lg:text-[5rem] font-bold text-forest-900 mb-3 sm:mb-6"
            style={{ letterSpacing: '-0.02em' }}
          >
            {t.hero.titleTop}
            <br />
            <span className="text-gradient">{t.hero.titleBottom}</span>
                    </h1>

          {/* Subheadline - Smaller on mobile */}
          <p className="hero-sub">
            {t.hero.subtitle}
          </p>

          {/* CTA Buttons: side by side when both fit (.cta-pair). On phones the second is a
              quiet text link (.hero-cta-2), so the hero shows one button row above the action
              bar's two buttons, never two rows of pill buttons. */}
          <div
            className="hero-in cta-pair justify-center sm:items-center mb-5 sm:mb-16"
            style={{ animationDelay: '100ms' }}
          >
            <a
              href="#products"
              onClick={(event) => scrollToSection(event, 'products')}
              className="group cta cta-l"
            >
              {t.hero.explore}
              <ArrowRight className="arrow-go" />
            </a>
            <a
              href="#services"
              onClick={(event) => scrollToSection(event, 'services')}
              className="group cta-2 cta-l hero-cta-2"
            >
              {/* An arrow, not Play: this opens a section, and Play would promise a video
                  (check-consistency fails a link that carries Play). */}
              {t.hero.ourServices}
              <ArrowRight className="arrow-go" />
            </a>
                  </div>

          {/* Trust Indicators: small chips on phones, icon and two lines from md (.ti-*) */}
          <div className="hero-in" style={{ animationDelay: '200ms' }}>
            <div className="ti-row">
              <TrustIndicator
                icon="check"
                title={t.hero.freeDelivery}
                subtitle={t.hero.acrossQatar}
                bgColor="bg-forest-100"
                iconColor="text-forest-700"
              />
              <TrustIndicator
                icon="tool"
                title={t.hero.freeInstall}
                subtitle={t.hero.proTeam}
                bgColor="bg-gold-100"
                iconColor="text-gold-600"
              />
              <TrustIndicator
                icon="star"
                title={t.hero.happyCustomers}
                subtitle={t.hero.customers}
                chip={`${t.hero.customersCount} ${t.hero.customers}`}
                bgColor="bg-teal-100"
                iconColor="text-teal-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* From md, a white fade at the foot of the video, under the client logos. */}
      <div
        className="hero-fade absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-white via-white/80 to-transparent max-md:hidden"
        style={{ animationDelay: '300ms' }}
      />

      <HeroLogos label={t.hero.trustedBy} />
    </section>
  );
}

// Trust Indicator Component for cleaner code
function TrustIndicator({
  icon,
  title,
  subtitle,
  bgColor,
  iconColor,
  chip,
}: {
  icon: 'check' | 'tool' | 'star';
  title: string;
  subtitle: string;
  bgColor: string;
  iconColor: string;
  /** The phone chip's one line, when the title alone doesn't say it ("1000+ Customers"). */
  chip?: string;
}) {
  const icons = {
    check: (
      <svg className={iconColor} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    tool: (
      <svg className={iconColor} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    star: (
      <svg className={iconColor} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
  };

  return (
    <div className="ti">
      <div className={`ti-icon ${bgColor}`}>{icons[icon]}</div>
      <div className="text-start">
        {chip ? (
          <p className="ti-title">
            {/* The space keeps the two apart for anything reading the text without CSS. */}
            <span className="sm:hidden">{chip}</span>{" "}
            <span className="max-sm:hidden">{title}</span>
          </p>
        ) : (
          <p className="ti-title">{title}</p>
        )}
        <p className="ti-sub">{subtitle}</p>
      </div>
    </div>
  );
}
