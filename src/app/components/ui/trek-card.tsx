import { useState, useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, Clock, Sun } from 'lucide-react';
import type { Trek } from '../../../lib/treks-data';
import { FALLBACK_IMAGE } from '../../../lib/treks-data';

interface TrekCardProps {
    trek: Trek;
    onViewDetails: (slug: string) => void;
    variant?: 'horizontal' | 'vertical';
}

export function TrekCard({ trek, onViewDetails, variant = 'horizontal' }: TrekCardProps) {
    const { slug, name, difficulty, durationDays, bestSeason, shortDescription, images } = trek;
    const [activeIdx, setActiveIdx] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const safeImages = images.length > 0 ? images : [FALLBACK_IMAGE];
    const total = safeImages.length;

    const goTo = useCallback(
        (idx: number) => {
            if (isTransitioning || total <= 1) return;
            setIsTransitioning(true);
            setActiveIdx((idx + total) % total);
            setTimeout(() => setIsTransitioning(false), 300);
        },
        [isTransitioning, total]
    );

    useEffect(() => {
        if (total <= 1) return;
        intervalRef.current = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % total);
        }, 4000);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [total]);

    const handlePrev = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        goTo(activeIdx - 1);
    };

    const handleNext = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        goTo(activeIdx + 1);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.touches[0].clientX);
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStart === null) return;
        const diff = touchStart - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
            diff > 0 ? handleNext() : handlePrev();
        }
        setTouchStart(null);
    };

    return (
        <article
            className={[
                "group rounded-2xl overflow-hidden border transition-all duration-300",
                variant === 'vertical' ? "flex flex-col h-full" : ""
            ].join(' ')}
            style={{ 
                backgroundColor: 'var(--card-bg)', 
                borderColor: 'var(--border)'
            }}
            aria-label={`Trek: ${name}`}
        >
            <div className={[
                "flex min-h-0",
                variant === 'vertical' ? "flex-col" : "flex-col md:flex-row"
            ].join(' ')}>
                {/* ── Image Carousel ── */}
                <div
                    className={[
                        "relative aspect-video overflow-hidden flex-shrink-0",
                        variant === 'vertical' ? "w-full" : "md:w-5/12 lg:w-2/5 md:aspect-auto"
                    ].join(' ')}
                    style={{ backgroundColor: 'var(--section-bg)' }}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    aria-label={`${name} photo gallery`}
                    role="region"
                >
                    {safeImages.map((src, i) => (
                        <img
                            key={src}
                            src={src}
                            alt={`${name} — photo ${i + 1}`}
                            width={800}
                            height={450}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                            }}
                            className={[
                                'absolute inset-0 w-full h-full object-cover transition-opacity duration-500',
                                i === activeIdx ? 'opacity-100' : 'opacity-0',
                            ].join(' ')}
                        />
                    ))}

                    <span className="absolute top-3 left-3 px-2.5 py-1 text-white text-xs font-semibold rounded-full z-10" style={{ backgroundColor: 'var(--accent-bg)', opacity: 0.9 }}>
                        {difficulty}
                    </span>

                    {total > 1 && (
                        <>
                            <button
                                onClick={handlePrev}
                                aria-label="Previous photo"
                                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                onClick={handleNext}
                                aria-label="Next photo"
                                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </>
                    )}

                    {total > 1 && (
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10" role="tablist" aria-label="Image indicators">
                            {safeImages.map((_, i) => (
                                <button
                                    key={i}
                                    role="tab"
                                    aria-selected={i === activeIdx}
                                    aria-label={`Photo ${i + 1}`}
                                    onClick={() => goTo(i)}
                                    className={[
                                        'w-1.5 h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none',
                                        i === activeIdx
                                            ? 'bg-white w-4'
                                            : 'bg-white/60 hover:bg-white/80',
                                    ].join(' ')}
                                />
                            ))}
                        </div>
                    )}

                    {total > 1 && (
                        <span className="absolute top-3 right-3 px-2 py-0.5 bg-black/40 backdrop-blur-sm text-white text-xs rounded-full z-10">
                            {activeIdx + 1}/{total}
                        </span>
                    )}
                </div>

                {/* ── Content ── */}
                <div className={[
                    "flex-1 flex flex-col justify-between transition-colors",
                    variant === 'vertical' ? "p-5" : "p-5 sm:p-6 md:p-8"
                ].join(' ')}>
                    <div>
                        <div className="flex items-center gap-4 mb-2 text-[10px] sm:text-xs font-semibold uppercase tracking-widest transition-colors">
                            <span className="flex items-center gap-1" style={{ color: 'var(--accent-bg)' }}>
                                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {durationDays} Days
                            </span>
                            <span className="flex items-center gap-1 opacity-50">
                                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {bestSeason}
                            </span>
                        </div>
                        <h2 className={[
                            "font-bold leading-tight transition-colors",
                            variant === 'vertical' ? "text-lg mb-2" : "text-xl sm:text-2xl mb-3"
                        ].join(' ')}>
                            {name}
                        </h2>
                        <p className={[
                            "opacity-70 text-sm leading-relaxed transition-colors",
                            variant === 'vertical' ? "line-clamp-3" : "sm:text-base md:line-clamp-none"
                        ].join(' ')}>
                            {shortDescription}
                        </p>
                    </div>

                    <div className={[
                        "mt-5 flex gap-3",
                        variant === 'vertical' ? "items-center" : "flex-col sm:flex-row items-start sm:items-center"
                    ].join(' ')}>
                        <button
                            onClick={() => onViewDetails(slug)}
                            id={`view-details-${slug}`}
                            aria-label={`View details for ${name}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2"
                            style={{ backgroundColor: 'var(--accent-bg)', boxShadow: '0 4px 12px rgba(var(--primary), 0.2)' }}
                        >
                            View Details
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}
