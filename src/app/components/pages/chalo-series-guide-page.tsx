import { useState, useCallback, useEffect, useRef } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    ArrowLeft,
    Clock,
    Lightbulb,
    MapPin,
    Phone,
    Star,
} from 'lucide-react';
import {
    getDestinationBySlug,
    FALLBACK_IMAGE,
} from '../../../lib/chalo-series-data';

interface ChaloSeriesGuidePageProps {
    slug: string | null;
    onBack: () => void;
}

export function ChaloSeriesGuidePage({ slug, onBack }: ChaloSeriesGuidePageProps) {
    const destination = slug ? getDestinationBySlug(slug) : undefined;
    const [heroIdx, setHeroIdx] = useState(0);
    const [transitioning, setTransitioning] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Update document title & meta for SEO
    useEffect(() => {
        if (!destination) return;
        const prev = document.title;
        document.title = `${destination.name} Travel Guide — Chalo Series | MapsMyWay`;

        // Update/create meta description
        let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        const prevDesc = meta?.content ?? '';
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
        }
        meta.content = `Complete travel guide to ${destination.name}: history, best time to visit, travel tips, and nearby attractions. Plan your trip with MapsMyWay.`;

        return () => {
            document.title = prev;
            if (meta) meta.content = prevDesc;
        };
    }, [destination]);

    // JSON-LD structured data injection
    useEffect(() => {
        if (!destination) return;
        const schema = {
            '@context': 'https://schema.org',
            '@type': 'TouristAttraction',
            name: destination.name,
            description: destination.shortDescription,
            url: `https://mapsmyway.com/chalo-series/${destination.slug}`,
            image: (destination.images[0] ?? FALLBACK_IMAGE).startsWith('http')
                ? (destination.images[0] ?? FALLBACK_IMAGE)
                : `https://mapsmyway.com${destination.images[0] ?? FALLBACK_IMAGE}`,
            touristType: destination.badge ?? 'Tourism',
            aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.8',
                reviewCount: '120',
            },
        };
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = `schema-${destination.slug}`;
        script.text = JSON.stringify(schema);
        document.head.appendChild(script);
        return () => {
            document.getElementById(`schema-${destination.slug}`)?.remove();
        };
    }, [destination]);

    const safeImages = destination && destination.images.length > 0 ? destination.images : [FALLBACK_IMAGE];
    const total = safeImages.length;

    const goTo = useCallback(
        (idx: number) => {
            if (transitioning || total <= 1) return;
            setTransitioning(true);
            setHeroIdx((idx + total) % total);
            setTimeout(() => setTransitioning(false), 400);
        },
        [transitioning, total],
    );

    useEffect(() => {
        setHeroIdx(0);
        if (total <= 1) return;
        intervalRef.current = setInterval(() => {
            setHeroIdx((prev) => (prev + 1) % total);
        }, 5000);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [slug, total]);

    const handlePrev = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        goTo(heroIdx - 1);
    };
    const handleNext = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        goTo(heroIdx + 1);
    };

    const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStart === null) return;
        const diff = touchStart - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) diff > 0 ? handleNext() : handlePrev();
        setTouchStart(null);
    };

    // ── Not found ──────────────────────────────────────────────────────────────
    if (!destination) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
                <MapPin className="h-12 w-12 text-slate-300 mb-4" aria-hidden="true" />
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Destination not found</h1>
                <p className="text-slate-500 mb-6 max-w-sm">
                    We couldn't find a guide for that destination. Please go back and try another.
                </p>
                <button
                    onClick={onBack}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a8a] text-white text-sm font-semibold rounded-lg hover:bg-[#1e3a8a]/90 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Chalo Series
                </button>
            </div>
        );
    }

    const { name, tagline, badge, guideContent } = destination;
    const { overview, history, spiritualImportance, bestTimeToVisit, travelTips, nearbyAttractions } = guideContent;

    return (
        <div className="min-h-screen transition-colors duration-500" style={{ backgroundColor: 'var(--background)' }}>
            {/* ── Hero Slider ─────────────────────────────────────────────────────── */}
            <section
                className="relative h-[55vh] sm:h-[65vh] md:h-[70vh] overflow-hidden"
                style={{ background: 'var(--sky-gradient)' }}
                aria-label={`${name} hero gallery`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {safeImages.map((src, i) => (
                    <img
                        key={src}
                        src={src}
                        alt={`${name} — scenic view ${i + 1}`}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        className={[
                            'absolute inset-0 w-full h-full object-cover transition-opacity duration-700',
                            i === heroIdx ? 'opacity-30' : 'opacity-0',
                        ].join(' ')}
                    />
                ))}

                {/* Seamless Bottom Fade */}
                <div 
                    className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                {/* Back button */}
                <button
                    onClick={onBack}
                    aria-label="Back to Chalo Series"
                    className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-black/40 backdrop-blur-sm text-white text-sm font-medium rounded-full hover:bg-black/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </button>

                {/* Carousel controls */}
                {total > 1 && (
                    <>
                        <button
                            onClick={handlePrev}
                            aria-label="Previous photo"
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            onClick={handleNext}
                            aria-label="Next photo"
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </>
                )}

                {/* Dot indicators */}
                {total > 1 && (
                    <div className="absolute bottom-16 sm:bottom-20 left-0 right-0 flex justify-center gap-1.5 z-20">
                        {safeImages.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => goTo(i)}
                                aria-label={`Photo ${i + 1}`}
                                aria-selected={i === heroIdx}
                                className={[
                                    'h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none',
                                    i === heroIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80',
                                ].join(' ')}
                            />
                        ))}
                    </div>
                )}

                {/* Title overlay */}
                <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-8">
                    <div className="max-w-4xl mx-auto">
                        {badge && (
                            <span className="inline-block mb-3 px-3 py-1 text-white text-xs font-semibold rounded-full shadow-sm" style={{ backgroundColor: 'var(--accent-bg)' }}>
                                {badge}
                            </span>
                        )}
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight" style={{ color: 'var(--nav-text)' }}>
                            {name}
                        </h1>
                        <p className="text-sm sm:text-base mt-2 font-medium opacity-80" style={{ color: 'var(--nav-text)' }}>{tagline}</p>
                    </div>
                </div>
            </section>

            {/* ── Content Sections ─────────────────────────────────────────────────── */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">

                {/* Overview */}
                <section aria-labelledby="overview-heading">
                    <SectionLabel>Destination Overview</SectionLabel>
                    <h2 id="overview-heading" className="text-xl sm:text-2xl font-bold mb-4">
                        About {name}
                    </h2>
                    <p className="opacity-70 text-sm sm:text-base leading-relaxed">{overview}</p>
                </section>

                {/* History / Spiritual Importance */}
                <section aria-labelledby="history-heading" className="rounded-2xl p-6 sm:p-8 border border-transparent" style={{ backgroundColor: 'var(--section-bg)' }}>
                    <SectionLabel>History & Significance</SectionLabel>
                    <h2 id="history-heading" className="text-xl sm:text-2xl font-bold mb-4">
                        {spiritualImportance ? 'Spiritual Importance' : 'Historical Background'}
                    </h2>
                    <p className="opacity-70 text-sm sm:text-base leading-relaxed mb-4">{history}</p>
                    {spiritualImportance && (
                        <p className="opacity-70 text-sm sm:text-base leading-relaxed">{spiritualImportance}</p>
                    )}
                </section>

                {/* Best Time to Visit */}
                <section aria-labelledby="best-time-heading">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                            <Clock className="h-5 w-5 text-amber-500" aria-hidden="true" />
                        </div>
                        <div>
                            <SectionLabel>Planning</SectionLabel>
                            <h2 id="best-time-heading" className="text-xl font-bold leading-tight">
                                Best Time to Visit
                            </h2>
                        </div>
                    </div>
                    {Array.isArray(bestTimeToVisit) ? (
                        <ul className="list-disc pl-12 space-y-2 mt-2" aria-label="Best months to visit">
                            {bestTimeToVisit.map((item, i) => (
                                <li key={i} className="opacity-70 text-sm sm:text-base leading-relaxed">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="opacity-70 text-sm sm:text-base leading-relaxed pl-12">{bestTimeToVisit}</p>
                    )}
                </section>

                {/* Travel Tips */}
                <section aria-labelledby="tips-heading" className="rounded-2xl p-6 sm:p-8 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(var(--primary), 0.1)' }}>
                            <Lightbulb className="h-5 w-5" style={{ color: 'var(--accent-bg)' }} aria-hidden="true" />
                        </div>
                        <div>
                            <SectionLabel>Expert Advice</SectionLabel>
                            <h2 id="tips-heading" className="text-xl font-bold leading-tight">
                                Travel Tips
                            </h2>
                        </div>
                    </div>
                    <ul className="space-y-3 pl-2" aria-label={`Travel tips for ${name}`}>
                        {travelTips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <span
                                    className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                                    aria-hidden="true"
                                    style={{ backgroundColor: 'var(--accent-bg)' }}
                                >
                                    {i + 1}
                                </span>
                                <p className="opacity-70 text-sm sm:text-base leading-relaxed">{tip}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Nearby Attractions */}
                <section aria-labelledby="nearby-heading">
                    <SectionLabel>Explore More</SectionLabel>
                    <h2 id="nearby-heading" className="text-xl sm:text-2xl font-bold mb-5">
                        Nearby Attractions
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {nearbyAttractions.map((attr) => (
                            <div
                                key={attr.name}
                                className="flex gap-4 p-4 border rounded-xl hover:shadow-sm transition-all"
                                style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
                                role="article"
                                aria-label={`Nearby: ${attr.name}`}
                            >
                                <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(var(--primary), 0.05)' }}>
                                    <Star className="h-4 w-4" style={{ color: 'var(--accent-bg)' }} aria-hidden="true" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                        <h3 className="text-sm font-semibold">{attr.name}</h3>
                                        <span className="text-[10px] opacity-40 bg-slate-500/10 px-1.5 py-0.5 rounded-full">
                                            {attr.distance}
                                        </span>
                                    </div>
                                    <p className="text-xs opacity-50 leading-relaxed">{attr.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* ── CTA Section ─────────────────────────────────────────────────────── */}
            <section className="py-14" style={{ backgroundColor: 'var(--accent-bg)' }} aria-label="Book tour or contact">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-white/60 mb-3">
                        Plan Your Trip
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                        Ready to Visit {name}?
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8 max-w-xl mx-auto">
                        Our travel experts can design a personalised itinerary just for you — including accommodation, local guides, and seamless transfers.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                            onClick={() => {
                                window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: `Chalo Series: ${name}` }));
                            }}
                            className="inline-flex items-center gap-2 px-7 py-3 bg-white text-sm font-semibold rounded-lg hover:bg-white/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-lg"
                            style={{ color: 'var(--accent-bg)' }}
                        >
                            Book Tour
                        </button>
                        <div className="relative group">
                            <button
                                className="inline-flex items-center gap-2 px-7 py-3 border border-white/30 text-white text-sm font-semibold rounded-lg hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <Phone className="h-4 w-4" />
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

            {/* ── Back link ──────────────────────────────────────────────────────── */}
            <div className="py-5 border-t" style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}>
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <button
                        onClick={onBack}
                        className="inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-2 transition-colors"
                        style={{ color: 'var(--accent-bg)' }}
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Chalo Series
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Small helper component ─────────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--accent-bg)' }}>
            {children}
        </p>
    );
}
