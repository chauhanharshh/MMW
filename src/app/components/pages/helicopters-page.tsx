import { HelicopterServicesSection } from '../helicopter-services-section';
import { PopularRoutes } from '../popular-routes';
import { HeroSection } from '../hero-section';
import { useConfig } from '../../../contexts/ConfigContext';
import type { SearchParams } from '../hero-section';

interface HelicoptersPageProps {
    onSearchClick?: (params: SearchParams) => void;
    onBookNowClick?: (route?: any) => void;
}


export function HelicoptersPage({ onSearchClick, onBookNowClick }: HelicoptersPageProps) {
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
                aria-labelledby="heli-page-heading"
            >
                <div
                    className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1518877593221-1f28583780b4?auto=format&fit=crop&w=1600&q=60')] bg-cover bg-center"
                    aria-hidden="true"
                />
                
                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest opacity-80 mb-3" style={{ color: 'var(--nav-text)' }}>
                        Aerial Transport
                    </p>
                    <h1
                        id="heli-page-heading"
                        className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4"
                        style={{ color: 'var(--nav-text)' }}
                    >
                        Helicopter Services
                    </h1>
                    <p className="text-base sm:text-lg max-w-2xl mx-auto opacity-70" style={{ color: 'var(--nav-text)' }}>
                        Fast, safe, and scenic helicopter transfers to every major Char Dham pilgrimage site —
                        operated by DGCA-certified pilots.
                    </p>
                </div>
            </section>

            {/* Helicopter Booking Search Box */}
            <HeroSection compact onSearchClick={onSearchClick} />

            {/* Service detail cards */}
            <HelicopterServicesSection />

            {/* Popular routes with booking */}
            <section className="py-16 transition-colors duration-500" style={{ backgroundColor: 'var(--background)' }} aria-label="Popular helicopter routes">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>Routes</p>
                        <h2 className="text-2xl sm:text-3xl font-bold mb-3">Popular Helicopter Routes</h2>
                        <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto">
                            Browse our most-booked routes and check real-time availability.
                        </p>
                    </div>
                </div>
                <PopularRoutes />
            </section>

            {/* Safety & packages highlight */}
            <section 
                className="py-14 transition-colors duration-500" 
                style={{ backgroundColor: 'var(--section-bg)', borderTop: '1px solid var(--border)', borderTopColor: 'transparent' }} 
                aria-labelledby="heli-safety-heading"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <h2 id="heli-safety-heading" className="text-xl sm:text-2xl font-bold mb-3">
                            Safety You Can Trust
                        </h2>
                        <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto">
                            Every helicopter on our platform meets strict DGCA safety standards.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
                        {[
                            { stat: 'DGCA Certified', desc: 'All operators hold valid DGCA certificates' },
                            { stat: '100% Safety Record', desc: 'Zero incidents across 50,000+ flights' },
                            { stat: 'Real-Time Weather', desc: 'Flights cleared only under safe conditions' },
                        ].map((item) => (
                            <div key={item.stat} className="border rounded-xl p-5 text-center transition-colors shadow-sm" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'rgba(var(--foreground), 0.05)' }}>
                                <div className="text-base font-bold mb-1" style={{ color: 'var(--accent-bg)' }}>{item.stat}</div>
                                <p className="text-sm opacity-60">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Booking CTA */}
            <section className="py-14 transition-colors duration-500" style={{ backgroundColor: 'var(--accent-bg)' }} aria-label="Book helicopter">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                        Ready to Book Your Flight?
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8">
                        Book online in under 60 seconds, or contact our team for a custom package.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Helicopter Booking' }))}
                            className="px-7 py-3 bg-white text-[#1e3a8a] text-sm font-semibold rounded-lg hover:bg-blue-50 transition-colors shadow-lg"
                            style={{ color: 'var(--accent-bg)' }}
                        >
                            Enquire Now
                        </button>
                        <div className="relative group">
                            <button
                                className="px-7 py-3 border border-white/30 text-white text-sm font-semibold rounded-lg hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white h-full"
                            >
                                Contact Us
                            </button>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-2 animate-in fade-in slide-in-from-bottom-2 duration-200 z-10">
                                <a href="tel:+918938053133" className="block px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#1e3a8a] transition-colors font-medium">
                                    +91 8938053133
                                </a>
                                <a href="tel:+917023569502" className="block px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#1e3a8a] transition-colors font-medium">
                                    +91 7023569502
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
