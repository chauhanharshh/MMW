import { DESTINATIONS } from '../../../lib/chalo-series-data';
import { DestinationCard } from '../ui/destination-card';
import { MapPin } from 'lucide-react';

interface ChaloSeriesPageProps {
    onSelectDestination: (slug: string) => void;
}

export function ChaloSeriesPage({ onSelectDestination }: ChaloSeriesPageProps) {
    return (
        <div className="transition-colors duration-500">
            {/* ── Hero Banner ──────────────────────────────────────────────────── */}
            <section
                className="relative overflow-hidden"
                style={{ 
                    background: 'var(--sky-gradient)',
                    marginTop: '-56px',
                    paddingTop: '56px',
                    minHeight: '40vh'
                }}
                aria-labelledby="chalo-series-heading"
            >
                <div
                    className="absolute inset-0 opacity-20 bg-[url('/images/chalo/chalein.webp')] bg-cover bg-center bg-no-repeat"
                    aria-hidden="true"
                />

                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col items-center text-center">
                    <div className="max-w-3xl flex flex-col items-center">
                        <h1
                            id="chalo-series-heading"
                            className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4"
                            style={{ color: 'var(--nav-text)' }}
                        >
                            Chalo Series
                        </h1>
                        <p className="text-base sm:text-lg leading-relaxed max-w-2xl opacity-70" style={{ color: 'var(--nav-text)' }}>
                            Immersive Travel Guides • Sacred Destinations • Spiritual Growth
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Destination Cards List ────────────────────────────────────────── */}
            <section
                className="py-12 sm:py-16 transition-colors duration-500"
                style={{ backgroundColor: 'var(--background)' }}
                aria-labelledby="destinations-list-heading"
            >
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
                            Explore
                        </p>
                        <h2
                            id="destinations-list-heading"
                            className="text-2xl sm:text-3xl font-bold mb-3"
                        >
                            Popular Destinations
                        </h2>
                        <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto">
                            Click on any destination to get the complete travel guide — history, best time to visit, tips, and more.
                        </p>
                    </div>

                    <ol className="space-y-6 list-none" aria-label="Destinations list">
                        {DESTINATIONS.map((dest) => (
                            <li key={dest.slug}>
                                <DestinationCard
                                    destination={dest}
                                    onViewGuide={onSelectDestination}
                                />
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── Bottom CTA ── */}
            <section 
                className="py-14 transition-colors duration-500" 
                style={{ backgroundColor: 'var(--accent-bg)' }} 
                aria-label="Book a tour"
            >
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                        Ready to Start Your Journey?
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8 max-w-xl mx-auto">
                        Our travel experts can craft a personalised itinerary for any destination in the Chalo Series. Get in touch today.
                    </p>
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Chalo Series' }))}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-white text-sm font-semibold rounded-lg hover:bg-white/90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-lg"
                        style={{ color: 'var(--accent-bg)' }}
                    >
                        Enquire Now
                    </button>
                </div>
            </section>
        </div>
    );
}
