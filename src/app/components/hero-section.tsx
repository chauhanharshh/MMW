import { useState } from 'react';
import { Calendar, Users, Search, Minus, Plus, ArrowRight } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { LocationSelect } from './ui/location-select';
import { getLocationName } from '../../lib/locations';
import { useConfig } from '../../contexts/ConfigContext';
import { SHOW_HELICOPTERS } from '../../contexts/ConfigContext';


interface PassengerCounts { adults: number; children: number; }

export interface SearchParams {
  from: string;
  to: string;
  date: string;
  seats: number;
}

interface HeroSectionProps {
  onSearchClick?: (params: SearchParams) => void;
  /** When true, renders only the booking widget (no hero background/headline). Used on /helicopters. */
  compact?: boolean;
}

const POPULAR_ROUTES = [
  { label: 'Dehradun → Kedarnath', from: 'DEHRA', to: 'KEDAR' },
  { label: 'Phata → Kedarnath', from: 'PHATA', to: 'KEDAR' },
  { label: 'Dehradun → Badrinath', from: 'DEHRA', to: 'BADRI' },
  { label: 'Guptkashi → Kedarnath', from: 'GUPTKASHI', to: 'KEDAR' },
];

const ALL_TABS = ['Hotels', 'Helicopters', 'Tours'] as const;
type Tab = typeof ALL_TABS[number];
const TABS = ALL_TABS.filter((t) => SHOW_HELICOPTERS || t !== 'Helicopters') as Tab[];

export function HeroSection({ onSearchClick, compact = false }: HeroSectionProps) {
  const { config } = useConfig();
  const [activeTab, setActiveTab] = useState<Tab>(SHOW_HELICOPTERS ? 'Helicopters' : 'Hotels');
  const [passengers, setPassengers] = useState<PassengerCounts>({ adults: 1, children: 0 });
  const [isPassengerOpen, setIsPassengerOpen] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [attempted, setAttempted] = useState(false);

  // Live config values with hardcoded fallbacks
  const heroTitle = String(config.heroTitle || 'Reach Sacred Peaks, Faster & Safer');
  const heroSubtitle = String(config.heroSubtitle || 'Book helicopter rides to Kedarnath, Badrinath & Char Dham — in under 60 seconds.');
  const heroCtaText = String(config.heroCtaText || 'Search Available Flights');
  const heroBgImage = String(config.heroBgImage || 'https://images.unsplash.com/photo-1759262987751-422c91923354?auto=format&fit=crop&w=1600&q=80');


  const totalPassengers = passengers.adults + passengers.children;
  const canSearch = !!from && !!to && !!date;

  const updatePassengers = (type: 'adults' | 'children', dir: 1 | -1) => {
    setPassengers(prev => {
      const next = prev[type] + dir;
      if (type === 'adults' && next < 1) return prev;
      if (type === 'children' && next < 0) return prev;
      return { ...prev, [type]: next };
    });
  };

  const passengerLabel = [
    passengers.adults > 0 ? `${passengers.adults} Adult${passengers.adults > 1 ? 's' : ''}` : '',
    passengers.children > 0 ? `${passengers.children} Child${passengers.children > 1 ? 'ren' : ''}` : '',
  ].filter(Boolean).join(', ');

  // ── Booking widget (shared between full-hero and compact modes) ─────────────
  const bookingWidget = (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b border-slate-200" role="tablist" aria-label="Booking type">
          {TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={[
                'flex-1 py-3 text-sm font-medium transition-colors relative focus-visible:outline-none',
                activeTab === tab
                  ? 'text-[#1e3a8a]'
                  : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#1e3a8a] rounded-t" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="p-5">
          {activeTab === 'Helicopters' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                {/* From */}
                <div className="space-y-1">
                  <label htmlFor="hero-from" className={`text-xs font-medium uppercase tracking-wide ${attempted && !from ? 'text-red-500' : 'text-slate-500'}`}>
                    From {attempted && !from && <span className="normal-case font-normal">— required</span>}
                  </label>
                  <div className={attempted && !from ? 'ring-1 ring-red-400 rounded-md' : ''}>
                    <LocationSelect
                      id="hero-from"
                      value={from}
                      onChange={setFrom}
                      placeholder="Departure helipad"
                    />
                  </div>
                </div>

                {/* To */}
                <div className="space-y-1">
                  <label htmlFor="hero-to" className={`text-xs font-medium uppercase tracking-wide ${attempted && !to ? 'text-red-500' : 'text-slate-500'}`}>
                    To {attempted && !to && <span className="normal-case font-normal">— required</span>}
                  </label>
                  <div className={attempted && !to ? 'ring-1 ring-red-400 rounded-md' : ''}>
                    <LocationSelect
                      id="hero-to"
                      value={to}
                      onChange={setTo}
                      placeholder="Destination"
                    />
                  </div>
                </div>

                {/* Date */}
                <div className="space-y-1">
                  <label htmlFor="hero-date" className={`text-xs font-medium uppercase tracking-wide ${attempted && !date ? 'text-red-500' : 'text-slate-500'}`}>
                    Date {attempted && !date && <span className="normal-case font-normal">— required</span>}
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" aria-hidden="true" />
                    <input
                      id="hero-date"
                      type="date"
                      className={`w-full h-10 pl-9 pr-3 border rounded-md text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 transition-colors ${attempted && !date
                        ? 'border-red-400 focus:ring-red-400/30'
                        : 'border-slate-200 focus:ring-[#1e3a8a]/30 focus:border-[#1e3a8a]'
                        }`}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {/* Passengers */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Passengers
                  </label>
                  <Popover open={isPassengerOpen} onOpenChange={setIsPassengerOpen}>
                    <PopoverTrigger asChild>
                      <button
                        className="relative w-full h-10 border border-slate-200 rounded-md px-3 pl-9 text-left text-sm text-slate-800 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30 focus:border-[#1e3a8a] transition-colors"
                        aria-label="Select passenger count"
                      >
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
                        {passengerLabel}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-4" align="start">
                      <div className="space-y-4">
                        {(['adults', 'children'] as const).map((cat) => (
                          <div key={cat} className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-medium text-slate-900 capitalize">{cat}</div>
                              <div className="text-xs text-slate-500">{cat === 'adults' ? 'Age 12+' : 'Age 2–12'}</div>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updatePassengers(cat, -1)}
                                disabled={cat === 'adults' ? passengers[cat] <= 1 : passengers[cat] <= 0}
                                className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:border-slate-400 disabled:opacity-40 transition-colors"
                                aria-label={`Decrease ${cat}`}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-semibold text-slate-900">{passengers[cat]}</span>
                              <button
                                onClick={() => updatePassengers(cat, 1)}
                                className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:border-slate-400 transition-colors"
                                aria-label={`Increase ${cat}`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500">{totalPassengers} passenger{totalPassengers !== 1 ? 's' : ''}</span>
                          <button
                            onClick={() => setIsPassengerOpen(false)}
                            className="text-xs font-medium text-[#1e3a8a] hover:underline"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={() => {
                  setAttempted(true);
                  if (!canSearch) return;
                  onSearchClick?.({ from, to, date, seats: totalPassengers });
                }}
                className={`w-full h-11 text-white text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a]/40 ${canSearch
                  ? 'bg-[#1e3a8a] hover:bg-[#1e3a8a]/90 cursor-pointer'
                  : 'bg-[#1e3a8a]/60 cursor-not-allowed'
                  }`}
                aria-label="Search for available helicopter routes"
                aria-disabled={!canSearch}
              >
                <Search className="h-4 w-4" />
                {heroCtaText === 'Search Available Flights' ? 'Enquire Pricing/Availability' : heroCtaText}
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="py-8 text-center text-slate-400 text-sm">
              {activeTab} booking coming soon.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── Compact mode: booking widget only (used on /helicopters page) ───────────
  if (compact) {
    return (
      <section className="py-8 bg-[#f8fafc] border-b border-slate-100" aria-label="Helicopter booking search">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1e3a8a] mb-2">Instant Booking</p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Search Available Helicopter Flights</h2>
          </div>
          {bookingWidget}
          {/* Popular routes */}
          <div className="mt-5 flex flex-wrap gap-2 justify-center" aria-label="Popular routes">
            <span className="text-xs text-slate-500 self-center">Popular:</span>
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.label}
                className="text-xs px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-full transition-colors"
                onClick={() => {
                  setFrom(route.from);
                  setTo(route.to);
                  onSearchClick?.({ from: route.from, to: route.to, date, seats: totalPassengers });
                }}
              >
                {route.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── Full hero mode (default — used on home page previously, kept intact) ────
  return (
    <section className="relative bg-slate-900 overflow-hidden" aria-labelledby="hero-heading">
      {/* Background image */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <img
          src={heroBgImage}
          alt=""
          className="w-full h-full object-cover opacity-40"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-900/80" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 md:py-24">
        {/* Hero text */}
        <div className="text-center mb-10">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-blue-300 mb-3">
            Premium Helicopter Booking Platform
          </p>
          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-4 tracking-tight"
          >
            {heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto">
            {heroSubtitle}
          </p>
        </div>

        {/* Search widget */}
        {bookingWidget}

        {/* Popular routes */}
        <div className="mt-5 flex flex-wrap gap-2 justify-center" aria-label="Popular routes">
          <span className="text-xs text-slate-400 self-center">Popular:</span>
          {POPULAR_ROUTES.map((route) => (
            <button
              key={route.label}
              className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white/90 hover:text-white border border-white/20 rounded-full transition-colors"
              onClick={() => {
                setFrom(route.from);
                setTo(route.to);
                onSearchClick?.({ from: route.from, to: route.to, date, seats: totalPassengers });
              }}
            >
              {route.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}