import { TREKS } from '../../../lib/treks-data';
import { TrekCard } from '../ui/trek-card';

interface TreksPageProps {
    onViewDetails: (slug: string) => void;
}

export function TreksPage({ onViewDetails }: TreksPageProps) {
    const handleViewDetails = (slug: string) => {
        onViewDetails(slug);
    };

    return (
        <div className="transition-colors duration-500">
            {/* ── Hero Banner ──────────────────────────────────────────────────── */}
            <section
                className="relative overflow-hidden flex items-center justify-center"
                style={{ 
                    background: 'var(--sky-gradient)',
                    marginTop: '-56px',
                    paddingTop: '56px',
                    minHeight: '45vh'
                }}
                aria-labelledby="treks-heading"
            >
                <div
                    className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=60')] bg-cover bg-center bg-no-repeat"
                    aria-hidden="true"
                />

                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex flex-col items-center text-center">
                    <div className="max-w-3xl flex flex-col items-center">
                        <h1
                            id="treks-heading"
                            className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4"
                            style={{ color: 'var(--nav-text)' }}
                        >
                            Conquer the Peaks
                        </h1>
                        <p className="text-base sm:text-lg leading-relaxed max-w-2xl opacity-70" style={{ color: 'var(--nav-text)' }}>
                            Himalayan Adventures • Guided Expeditions • Trek Essentials Included
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Trek Cards List ────────────────────────────────────────── */}
            <section
                className="py-12 sm:py-16 transition-colors duration-500"
                style={{ backgroundColor: 'var(--background)' }}
                aria-labelledby="treks-list-heading"
            >
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
                            Explore
                        </p>
                        <h2
                            id="treks-list-heading"
                            className="text-2xl sm:text-3xl font-bold mb-3"
                        >
                            Famous Treks
                        </h2>
                        <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto">
                            Browse out expertly crafted trekking itineraries for your next big adventure.
                        </p>
                    </div>

                    <ol className="space-y-6 list-none" aria-label="Treks list">
                        {TREKS.map((trek) => (
                            <li key={trek.slug}>
                                <TrekCard
                                    trek={trek}
                                    onViewDetails={handleViewDetails}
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
                aria-label="Book a trek"
            >
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                        Ready to Start Your Journey?
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8 max-w-xl mx-auto">
                        Our trekking experts can craft a personalised itinerary for an unforgettable mountain expedition. Get in touch today.
                    </p>
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Treks & Expeditions' }))}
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
