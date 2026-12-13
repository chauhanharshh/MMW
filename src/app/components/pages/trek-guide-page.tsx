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
    Calendar,
    Mountain,
} from 'lucide-react';
import {
    TREKS,
    FALLBACK_IMAGE,
} from '../../../lib/treks-data';
import { Helmet } from 'react-helmet-async';

interface TrekGuidePageProps {
    slug: string | null;
    onBack: () => void;
}

export function TrekGuidePage({ slug, onBack }: TrekGuidePageProps) {
    const trek = slug ? TREKS.find(t => t.slug === slug) : undefined;
    const [heroIdx, setHeroIdx] = useState(0);
    const [transitioning, setTransitioning] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Metadata handled by Helmet in render

    const safeImages = trek && trek.images.length > 0 ? trek.images : [FALLBACK_IMAGE];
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

    if (!trek) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
                <Mountain className="h-12 w-12 text-slate-300 mb-4" aria-hidden="true" />
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Trek not found</h1>
                <p className="text-slate-500 mb-6 max-w-sm">
                    We couldn't find a guide for that trek. Please go back and try another.
                </p>
                <button
                    onClick={onBack}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a8a] text-white text-sm font-semibold rounded-lg hover:bg-[#1e3a8a]/90 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Treks
                </button>
            </div>
        );
    }

    const { name, difficulty, durationDays, bestSeason, guideContent } = trek;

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
                        className={[
                            'absolute inset-0 w-full h-full object-cover transition-opacity duration-700',
                            i === heroIdx ? 'opacity-40' : 'opacity-0',
                        ].join(' ')}
                    />
                ))}

                <div 
                    className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-10"
                    style={{ background: 'linear-gradient(to bottom, transparent, var(--background))' }}
                />

                <button
                    onClick={onBack}
                    className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-black/40 backdrop-blur-sm text-white text-sm font-medium rounded-full hover:bg-black/60 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </button>

                {total > 1 && (
                    <>
                        <button
                            onClick={handlePrev}
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </>
                )}

                <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-8">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex gap-2 mb-3">
                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20">
                                {difficulty}
                            </span>
                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {durationDays} Days
                            </span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight" style={{ color: 'var(--nav-text)' }}>
                            {name}
                        </h1>
                        <p className="text-sm sm:text-base mt-2 font-medium opacity-80" style={{ color: 'var(--nav-text)' }}>
                            Best Season: {bestSeason}
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Content Sections ─────────────────────────────────────────────────── */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">

                {guideContent ? (
                    <>
                        {/* Overview */}
                        <section>
                            <SectionLabel>Trek Overview</SectionLabel>
                            <h2 className="text-xl sm:text-2xl font-bold mb-4">About {name}</h2>
                            <p className="opacity-70 text-sm sm:text-base leading-relaxed">{guideContent.overview}</p>
                        </section>

                        {/* History / Significance */}
                        <section className="rounded-2xl p-6 sm:p-8 border border-transparent" style={{ backgroundColor: 'var(--section-bg)' }}>
                            <SectionLabel>Significance</SectionLabel>
                            <h2 className="text-xl sm:text-2xl font-bold mb-4">History & Significance</h2>
                            <p className="opacity-70 text-sm sm:text-base leading-relaxed">{guideContent.history}</p>
                        </section>

                        {/* Difficulty & Best Time */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <section>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                                        <Mountain className="h-5 w-5 text-orange-500" />
                                    </div>
                                    <h3 className="text-lg font-bold">Difficulty Level</h3>
                                </div>
                                <p className="opacity-70 text-sm sm:text-base leading-relaxed">{guideContent.difficultyDetail}</p>
                            </section>

                            <section>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                                        <Calendar className="h-5 w-5 text-blue-500" />
                                    </div>
                                    <h3 className="text-lg font-bold">Best Time to Go</h3>
                                </div>
                                <p className="opacity-70 text-sm sm:text-base leading-relaxed">{guideContent.bestTimeToVisit}</p>
                            </section>
                        </div>

                        {/* Itinerary */}
                        {guideContent.itinerary && (
                            <section>
                                <SectionLabel>Route Map</SectionLabel>
                                <h2 className="text-xl sm:text-2xl font-bold mb-4">Detailed Itinerary</h2>
                                
                                {/* Disclaimer */}
                                <div className="mb-6 p-4 bg-amber-50/50 border-l-4 border-amber-400 rounded-r-xl">
                                    <p className="text-xs text-amber-800 leading-relaxed italic">
                                        <strong>Note:</strong> The itinerary and prices mentioned are subject to change based on weather conditions, government policies, forest department regulations, or other unforeseen circumstances. Your safety and comfort are our top priorities.
                                    </p>
                                </div>

                                <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 before:opacity-50">
                                    {guideContent.itinerary.map((item, i) => (
                                        <div key={i} className="relative pl-8">
                                            <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-[#1e3a8a] flex items-center justify-center z-10 shadow-sm">
                                                <div className="w-2 h-2 rounded-full bg-[#1e3a8a]" />
                                            </div>
                                            <h4 className="font-bold text-[#1e3a8a] text-sm mb-1">{item.day}</h4>
                                            <p className="opacity-70 text-sm sm:text-base">{item.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Travel Tips */}
                        <section className="rounded-2xl p-6 sm:p-8 border" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(var(--primary), 0.1)' }}>
                                    <Lightbulb className="h-5 w-5" style={{ color: 'var(--accent-bg)' }} />
                                </div>
                                <h2 className="text-xl font-bold">Pro Trekking Tips</h2>
                            </div>
                            <ul className="space-y-3 pl-2">
                                {guideContent.travelTips.map((tip, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <span className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'var(--accent-bg)' }}>
                                            {i + 1}
                                        </span>
                                        <p className="opacity-70 text-sm sm:text-base leading-relaxed">{tip}</p>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {/* Nearby Attractions */}
                        <section>
                            <SectionLabel>Explore More</SectionLabel>
                            <h2 className="text-xl sm:text-2xl font-bold mb-5">Nearby Places</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {guideContent.nearbyAttractions.map((attr) => (
                                    <div
                                        key={attr.name}
                                        className="flex gap-4 p-4 border rounded-xl hover:shadow-sm transition-all"
                                        style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
                                    >
                                        <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(var(--primary), 0.05)' }}>
                                            <Star className="h-4 w-4" style={{ color: 'var(--accent-bg)' }} />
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
                    </>
                ) : (
                    <div className="py-20 text-center">
                        <p className="opacity-50 italic">Detailed guide for this trek is coming soon...</p>
                    </div>
                )}
            </div>

            {/* ── CTA Section ─────────────────────────────────────────────────────── */}
            <section className="py-14" style={{ backgroundColor: 'var(--accent-bg)' }}>
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Ready to Start This Trek?</h2>
                    <p className="text-white/80 text-sm sm:text-base mb-8 max-w-xl mx-auto">
                        Get in touch with our trekking experts for a detailed plan, gear advice, and safe guided expeditions.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                            onClick={() => {
                                window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: `Trek: ${name}` }));
                            }}
                            className="inline-flex items-center gap-2 px-7 py-3 bg-white text-sm font-semibold rounded-lg hover:bg-white/90 transition-colors shadow-lg"
                            style={{ color: 'var(--accent-bg)' }}
                        >
                            Enquire Now
                        </button>
                        <a 
                            href="tel:+918938053133"
                            className="inline-flex items-center gap-2 px-7 py-3 border border-white/30 text-white text-sm font-semibold rounded-lg hover:bg-white/10 transition-colors"
                        >
                            <Phone className="h-4 w-4" />
                            Call Expert
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--accent-bg)' }}>
            {children}
        </p>
    );
}
