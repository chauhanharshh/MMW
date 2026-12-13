import { memo, useState, useCallback } from 'react';
import { TreksSection } from '../treks-section';
import { CharDhamSection } from '../char-dham-section';
import { HelicopterServicesSection } from '../helicopter-services-section';
import { ToursSection } from '../tours-section';
import { PopularRoutes } from '../popular-routes';
import { FeaturesSection } from '../features-section';
import { Testimonials } from '../testimonials';
import { FAQSection } from '../faq-section';
import { TrustSection } from '../trust-section';
import { Plane } from 'lucide-react';
import type { SearchParams } from '../hero-section';
import { SHOW_HELICOPTERS } from '../../../contexts/ConfigContext';
import { getOptimizedImageUrl } from '../../../lib/image-utils';
import MountainVistaParallax from '../ui/mountain-vista-bg';
import ThemeToggle from '../ui/ThemeToggle';

interface LandingPageProps {
  onSearchClick?: (params: SearchParams) => void;
  /** Navigate to the /helicopters page */
  onViewHelicopters?: () => void;
  onNavigate?: (page: any) => void;
  onBookNowClick?: (route?: any) => void;
  forcedHour?: number;
  onThemeChange?: (period: string) => void;
  currentPeriod?: string;
}

import { Helmet } from 'react-helmet-async';

export const LandingPage = memo(({
  onSearchClick: _onSearchClick,
  onViewHelicopters,
  onNavigate,
  onBookNowClick,
  forcedHour = -1,
  onThemeChange,
  currentPeriod
}: LandingPageProps) => {
  return (
    <div className="relative">
      <Helmet>
        <title>Mapsmyway - Home</title>
        <meta name="description" content="Premium Tours and Travels agency specializing in Char Dham Yatra, Uttarakhand Tours, and Pilgrimage Packages. Book reliable helicopter services and curated India tours with MapsMyWay." />
      </Helmet>
      {/* ── Section 1: Char Dham Overview ─────────────────────────────────── */}
      {/* Hero banner for Home page */}
      <MountainVistaParallax
        title="Ghumna Hai? Bas Chalo!"
        subtitle={["Escape", "Explore", "Repeat"]}
        forcedHour={forcedHour}
        onThemeChange={onThemeChange}
        currentPeriod={currentPeriod as any}
      />

      {/* Trust signals */}
      {/*<TrustSection />*/}

      {/* Treks Section — highlighting mountain adventures */}
      <TreksSection onNavigate={onNavigate} />

      {/* Char Dham destination details — vertical stacked layout */}
      <CharDhamSection onViewHelicopters={onViewHelicopters} onBookNowClick={onBookNowClick} />

      {/* ── Section 2: Helicopter Services Overview ───────────────────────── */}
      {SHOW_HELICOPTERS && <HelicopterServicesSection />}

      {/* Book Now CTA — navigates to /helicopters (hidden when SHOW_HELICOPTERS is false) */}
      {SHOW_HELICOPTERS && (
        <section className="py-12 bg-white" aria-label="Book helicopter flights">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1e3a8a] mb-3">Ready to Fly?</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
              Enquire for Helicopter Services
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mb-7 max-w-xl mx-auto">
              Fast, safe, and scenic helicopter transfers to every major Char Dham pilgrimage site —
              operated by DGCA-certified pilots. Search real-time availability in seconds.
            </p>
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Helicopter Services' }));
              }}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#1e3a8a] text-white text-sm font-semibold rounded-lg hover:bg-[#1e3a8a]/90 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a]/40"
              aria-label="Enquire now about helicopter services"
            >
              <Plane className="h-4 w-4" aria-hidden="true" />
              Enquire Now
            </button>
            {/*<p className="mt-4 text-xs text-slate-400">No reload · Scroll to top · Fully functional booking</p>*/}
          </div>
        </section>
      )}

      {/* ── Section 3: Tours & Travels ────────────────────────────────────── */}
      <ToursSection onNavigate={onNavigate} />

      {/* Popular Routes (helicopter) — hidden when SHOW_HELICOPTERS is false */}
      {SHOW_HELICOPTERS && <PopularRoutes />}

      {/* Features */}
      <FeaturesSection />

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <FAQSection />

      {/* CTA */}
      {/*<CTASection />*/}
    </div>
  );
});

LandingPage.displayName = 'LandingPage';