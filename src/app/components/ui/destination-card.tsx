import { useState, useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight } from 'lucide-react';
import type { Destination } from '../../../lib/chalo-series-data';
import { FALLBACK_IMAGE } from '../../../lib/chalo-series-data';

interface DestinationCardProps {
    destination: Destination;
    onViewGuide: (slug: string) => void;
}

export function DestinationCard({ destination, onViewGuide }: DestinationCardProps) {
    const { slug, name, tagline, shortDescription, images, badge } = destination;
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
        [isTransitioning, total],
    );

    // Auto-advance every 4 seconds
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

    // Touch / swipe support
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
            className="group rounded-2xl overflow-hidden border transition-all duration-300"
            style={{ 
                backgroundColor: 'var(--card-bg)', 
                borderColor: 'var(--border)'
            }}
            aria-label={`Destination: ${name}`}
        >
            <div className="flex flex-col md:flex-row min-h-0">
                {/* ── Image Carousel ── */}
                <div
                    className="relative md:w-5/12 lg:w-2/5 aspect-video md:aspect-auto overflow-hidden flex-shrink-0"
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

                    {/* Badge */}
                    {badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 text-white text-xs font-semibold rounded-full z-10" style={{ backgroundColor: 'var(--accent-bg)', opacity: 0.9 }}>
                            {badge}
                        </span>
                    )}

                    {/* Navigation arrows — only shown when multiple images */}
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

                    {/* Dot indicators */}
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

                    {/* Image counter */}
                    {total > 1 && (
                        <span className="absolute top-3 right-3 px-2 py-0.5 bg-black/40 backdrop-blur-sm text-white text-xs rounded-full z-10">
                            {activeIdx + 1}/{total}
                        </span>
                    )}
                </div>

                {/* ── Content ── */}
                <div className="flex-1 flex flex-col justify-between p-5 sm:p-6 md:p-8">
                    <div>
                        <div className="flex items-start gap-2 mb-1">
                            <MapPin className="h-4 w-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-bg)' }} aria-hidden="true" />
                            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent-bg)' }}>
                                {tagline}
                            </p>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight transition-colors">
                            {name}
                        </h2>
                        <p className="opacity-70 text-sm sm:text-base leading-relaxed line-clamp-4 md:line-clamp-none transition-colors">
                            {shortDescription}
                        </p>
                    </div>

                    <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        <button
                            onClick={() => onViewGuide(slug)}
                            id={`view-guide-${slug}`}
                            aria-label={`View complete guide for ${name}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 shadow-sm"
                            style={{ backgroundColor: 'var(--accent-bg)' }}
                        >
                            View Guide
                            <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onViewGuide(slug)}
                            aria-label={`Explore ${name}`}
                            className="text-sm font-medium transition-colors hover:underline underline-offset-2"
                            style={{ color: 'var(--accent-bg)' }}
                        >
                            Explore →
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}
