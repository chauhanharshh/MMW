import { ToursSection } from '../tours-section';
import { useConfig } from '../../../contexts/ConfigContext';

interface ToursPageProps {
    onBookNowClick?: (route?: any) => void;
    onNavigate?: (page: any) => void;
}

export function ToursPage({ onBookNowClick: _onBookNowClick, onNavigate }: ToursPageProps) {
    const { config } = useConfig();
    const supportEmail = String(config.supportEmail || 'support@mapsmyway.com');

    return (
        <div className="transition-colors duration-500">
            {/* Hero banner */}
            <section
                className="relative overflow-hidden"
                style={{ 
                    background: 'var(--sky-gradient)',
                    marginTop: '-56px',
                    paddingTop: '56px',
                    minHeight: '40vh'
                }}
                aria-labelledby="tours-page-heading"
            >
                <div
                    className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=60')] bg-cover bg-center"
                    aria-hidden="true"
                />
                
                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest opacity-80 mb-3" style={{ color: 'var(--nav-text)' }}>
                        Travel Packages
                    </p>
                    <h1
                        id="tours-page-heading"
                        className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4"
                        style={{ color: 'var(--nav-text)' }}
                    >
                        Tours &amp; Packages
                    </h1>
                    <p className="text-base sm:text-lg max-w-2xl mx-auto opacity-70" style={{ color: 'var(--nav-text)' }}>
                        Curated spiritual journeys and Himalayan adventures — designed for every type of traveller.
                    </p>
                </div>
            </section>

            {/* Tour cards grid */}
            <ToursSection onNavigate={onNavigate} />

            {/* Itinerary overview */}
            <section 
                className="py-16 transition-colors duration-500" 
                style={{ backgroundColor: 'var(--section-bg)', borderTop: '1px solid var(--border)', borderTopColor: 'transparent' }} 
                aria-labelledby="itinerary-heading"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>How It Works</p>
                        <h2 id="itinerary-heading" className="text-2xl sm:text-3xl font-bold mb-3">
                            Your Journey, Simplified
                        </h2>
                        <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto mb-4">
                            From booking to landing — we handle every detail so you can focus on the experience.
                        </p>
                        <p className="text-[10px] text-amber-600 font-medium italic max-w-lg mx-auto bg-amber-50/50 py-1.5 px-3 rounded-full border border-amber-100">
                            Note: Itinerary and pricing are subject to weather conditions and government policies.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
                        {[
                            { step: '01', title: 'Choose Package', desc: 'Select from our curated tours or request a custom itinerary.' },
                            { step: '02', title: 'Confirm & Pay', desc: 'Secure payment via Razorpay. Instant booking confirmation.' },
                            { step: '03', title: 'Pre-Departure Brief', desc: 'Our team contacts you with a full pre-travel guide.' },
                            { step: '04', title: 'Fly & Explore', desc: 'Board your helicopter and experience the Himalayas from above.' },
                        ].map((item) => (
                            <div key={item.step} className="bg-white/50 backdrop-blur-sm border border-slate-200/20 rounded-xl p-5" style={{ backgroundColor: 'var(--card-bg)' }}>
                                <div className="text-2xl font-bold opacity-10 mb-3" style={{ color: 'var(--accent-bg)' }}>{item.step}</div>
                                <h3 className="text-sm font-semibold mb-1.5">{item.title}</h3>
                                <p className="text-sm opacity-60 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What's Included */}
            <section className="py-14 transition-colors duration-500" style={{ backgroundColor: 'var(--background)' }} aria-labelledby="included-heading">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-8">
                        <h2 id="included-heading" className="text-xl sm:text-2xl font-bold mb-3">
                            What's Included
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                            'Helicopter transfers (one-way or round-trip)',
                            'DGCA-certified pilots & modern aircraft',
                            'Real-time weather clearance before every flight',
                            'Airport / helipad assistance',
                            'Emergency medical support coverage',
                            'Dedicated travel coordinator',
                            '24/7 customer support during travel',
                            'Digital booking confirmation & e-ticket',
                        ].map((item) => (
                            <div key={item} className="flex items-start gap-3 p-3 rounded-lg border transition-colors" style={{ backgroundColor: 'var(--section-bg)', borderColor: 'rgba(var(--foreground), 0.05)' }}>
                                <span className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                                    <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 12 12" aria-hidden="true">
                                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                                <span className="text-sm opacity-80">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Booking CTA */}
            <section className="py-14 transition-colors duration-500" style={{ backgroundColor: 'var(--accent-bg)' }} aria-label="Book a tour">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                        Book Your Dream Tour Today
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8">
                        Get in touch and our team will craft the perfect itinerary for you.
                    </p>
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Tour Package' }))}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-white text-[#1e3a8a] text-sm font-semibold rounded-lg hover:bg-blue-50 transition-colors shadow-lg"
                        style={{ color: 'var(--accent-bg)' }}
                    >
                        Enquire Now
                    </button>
                </div>
            </section>
        </div>
    );
}
