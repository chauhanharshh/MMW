import { CharDhamSection } from '../char-dham-section';
import { useConfig } from '../../../contexts/ConfigContext';

interface CharDhamPageProps {
    onBookNowClick?: (route?: any) => void;
    onViewHelicopters?: () => void;
}

export function CharDhamPage({ onBookNowClick: _onBookNowClick, onViewHelicopters }: CharDhamPageProps) {
    const { config } = useConfig();
    const supportEmail = String(config.supportEmail || 'support@mapsmyway.com');

    return (
        <div className="transition-colors duration-500">
            {/* SEO / Page meta via document.title side-effect */}
            <title>Char Dham Yatra — MapsMyWay</title>

            {/* Hero banner */}
            <section
                className="relative overflow-hidden"
                style={{ 
                    background: 'var(--sky-gradient)',
                    marginTop: '-56px',
                    paddingTop: '56px',
                    minHeight: '40vh'
                }}
                aria-labelledby="chardham-page-heading"
            >
                <div 
                    className="absolute inset-0 opacity-20 bg-[url('/images/chardham/cd.webp')] bg-cover bg-center" 
                    aria-hidden="true" 
                />
                
                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest mb-3 opacity-80" style={{ color: 'var(--nav-text)' }}>
                        Sacred Pilgrimage
                    </p>
                    <h1
                        id="chardham-page-heading"
                        className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4"
                        style={{ color: 'var(--nav-text)' }}
                    >
                        Char Dham Yatra
                    </h1>
                    <p className="text-base sm:text-lg max-w-2xl mx-auto opacity-70" style={{ color: 'var(--nav-text)' }}>
                        Four of the holiest shrines in Hinduism, nestled in the Garhwal Himalayas of Uttarakhand.
                        A journey of faith, devotion, and spiritual renewal.
                    </p>
                </div>
            </section>

            {/* All four destination descriptions — vertical stacked layout */}
            <CharDhamSection onViewHelicopters={onViewHelicopters} />

            {/* Enquiry CTA */}
            <section 
                className="py-14 transition-colors duration-500" 
                style={{ backgroundColor: 'var(--section-bg)', borderTop: '1px solid var(--border)', borderTopColor: 'transparent' }}
                aria-label="Char Dham enquiry"
            >
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-xl sm:text-2xl font-bold mb-3">
                        Plan Your Char Dham Journey
                    </h2>
                    <p className="opacity-70 text-sm sm:text-base mb-6">
                        Our travel specialists can help you build a personalised Char Dham itinerary with helicopter transfers, accommodation, and guide services.
                    </p>
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Char Dham Yatra' }))}
                        className="inline-flex items-center gap-2 px-6 py-3 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-all shadow-md"
                        style={{ backgroundColor: 'var(--accent-bg)' }}
                    >
                        Contact a Travel Specialist
                    </button>
                </div>
            </section>
        </div>
    );
}
