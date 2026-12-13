import { useEffect, useRef, useState, memo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useConfig } from '../../contexts/ConfigContext';
import { PreviewImage } from './ui/preview-image';

// ─── Types ────────────────────────────────────────────────────────────────────

const TOUR_KEYS = [
    { title: 'tour1Title', desc: 'tour1Desc', img: 'tour1Img', badge: 'tour1Badge' },
    { title: 'tour2Title', desc: 'tour2Desc', img: 'tour2Img', badge: 'tour2Badge' },
    { title: 'tour3Title', desc: 'tour3Desc', img: 'tour3Img', badge: 'tour3Badge' },
    { title: 'tour4Title', desc: 'tour4Desc', img: 'tour4Img', badge: 'tour4Badge' },
];

// ─── IntersectionObserver hook ────────────────────────────────────────────────

function useInView(threshold = 0.1) {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold });
        obs.observe(el);
        return () => obs.disconnect();
    }, [threshold]);
    return { ref, inView };
}

// ─── Schema.org JSON-LD ───────────────────────────────────────────────────────

const TouristTripSchema = memo(({ tours }: { tours: Array<{ title: string; desc: string; image: string }> }) => {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'TravelAgency',
        name: 'MapsMyWay',
        url: 'https://mapsmyway.com',
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Char Dham Helicopter Yatra',
            itemListElement: tours.map((t, i) => ({
                '@type': 'Offer',
                position: i + 1,
                name: t.title,
                description: t.desc,
                image: t.image.startsWith('http') ? t.image : `https://mapsmyway.com${t.image}`,
                seller: { '@type': 'TravelAgency', name: 'MapsMyWay' }
            }))
        }
    };
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
});

TouristTripSchema.displayName = 'TouristTripSchema';

// ─── Tour Card ─────────────────────────────────────────────────────────────────

const BADGE_STYLES: Record<string, string> = {
    'Most Popular': 'bg-amber-100 text-amber-800',
    'Best Value': 'bg-green-100 text-green-800',
    'Adventure': 'bg-blue-100 text-blue-800',
    'Customizable': 'bg-purple-100 text-purple-800',
};

const TourCard = memo(({ title, desc, img, badge, index, inView, supportEmail: _supportEmail, onClick }: {
    title: string; desc: string; img: string | string[]; badge: string;
    index: number; inView: boolean; supportEmail: string;
    onClick?: () => void;
}) => {
    const badgeStyle = BADGE_STYLES[badge] || 'bg-slate-500/10 text-slate-500';
    const images = Array.isArray(img) ? img : [img];
    const [currentImgIndex, setCurrentImgIndex] = useState(0);

    useEffect(() => {
        if (images.length <= 1 || !inView) return;
        const interval = setInterval(() => {
            setCurrentImgIndex((prev) => (prev + 1) % images.length);
        }, 3000 + (index * 200)); // Slight offset for each card
        return () => clearInterval(interval);
    }, [images.length, index, inView]);

    const currentImg = images[currentImgIndex] || '';

    return (
        <article
            onClick={onClick}
            className={`transition-colors border rounded-2xl overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 duration-300 min-w-[280px] sm:min-w-0 ${onClick ? 'cursor-pointer' : ''}`}
            style={{
                transitionDelay: inView ? `${index * 90}ms` : '0ms',
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(24px)',
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border)'
            }}
            aria-label={title}
        >
            {/* Image */}
            <div className="relative overflow-hidden bg-slate-500/5" style={{ aspectRatio: '16/9' }}>
                {currentImg && (
                    <PreviewImage
                        key={currentImgIndex}
                        src={currentImg}
                        alt={`${title} — helicopter tour package`}
                        className="w-full h-full object-cover transition-all duration-700 hover:scale-110 animate-in fade-in zoom-in-95"
                        loading="lazy"
                        decoding="async"
                        width={600}
                        height={338}
                        sizes="(max-width: 640px) 280px, (max-width: 1024px) 50vw, 25vw"
                    />
                )}
                {badge && (
                    <span className={`absolute top-3 left-3 text-[10px] font-semibold px-2.5 py-1 rounded-full ${badgeStyle}`}>
                        {badge}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-sm font-semibold mb-2 leading-snug">{title}</h3>
                <p className="text-sm opacity-60 leading-relaxed flex-1">{desc}</p>

                {/* Pricing + CTA */}
                <div className="mt-4 pt-4 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-xs opacity-40">Starting price on request</span>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: title }));
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:underline"
                        style={{ color: 'var(--accent-bg)' }}
                        aria-label={`Enquire about ${title}`}
                    >
                        Enquire
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </article>
    );
});

TourCard.displayName = 'TourCard';

// ─── Main Component ───────────────────────────────────────────────────────────

export const ToursSection = memo(({ onNavigate }: { onNavigate?: (page: any) => void }) => {
    const { config } = useConfig();
    const { ref, inView } = useInView();

    const sectionTitle = String(config.toursSectionTitle || 'Curated Spiritual Tours');
    const sectionSubtitle = String(config.toursSectionSubtitle || '');
    const supportEmail = String(config.supportEmail || 'support@mapsmyway.com');

    const schemaData = TOUR_KEYS.map((k) => {
        const val = config[k.img];
        const firstImg = Array.isArray(val) ? val[0] : String(val || '');
        return {
            title: String(config[k.title] || ''),
            desc: String(config[k.desc] || ''),
            image: firstImg,
        };
    });

    return (
        <section
            className="py-16 sm:py-24 transition-colors duration-500"
            style={{ backgroundColor: 'var(--background)' }}
            aria-labelledby="tours-heading"
        >
            <TouristTripSchema tours={schemaData} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {/* Header */}
                <div className="text-center mb-10 sm:mb-14">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
                        Travel Packages
                    </p>
                    <h2
                        id="tours-heading"
                        className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-tight"
                    >
                        {sectionTitle}
                    </h2>
                    <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                        {sectionSubtitle}
                    </p>
                </div>

                {/* Cards — horizontal scroll on mobile, 4-col grid on desktop */}
                <div ref={ref}>
                    {/* Mobile: grid instead of scroll for better scannability */}
                    <div className="sm:hidden grid grid-cols-1 gap-6">
                        {TOUR_KEYS.map(({ title: tKey, desc: dKey, img: iKey, badge: bKey }, i) => (
                            <TourCard
                                key={tKey}
                                title={String(config[tKey] || '')}
                                desc={String(config[dKey] || '')}
                                img={config[iKey] as string | string[]}
                                badge={String(config[bKey] || '')}
                                index={i}
                                inView={inView}
                                supportEmail={supportEmail}
                                onClick={() => {
                                    if (!onNavigate) return;
                                    if (i === 0) onNavigate('char-dham');
                                    else onNavigate('tours');
                                }}
                            />
                        ))}
                    </div>

                    {/* Desktop: 4-column grid */}
                    <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {TOUR_KEYS.map(({ title: tKey, desc: dKey, img: iKey, badge: bKey }, i) => (
                            <TourCard
                                key={tKey}
                                title={String(config[tKey] || '')}
                                desc={String(config[dKey] || '')}
                                img={config[iKey] as string | string[]}
                                badge={String(config[bKey] || '')}
                                index={i}
                                inView={inView}
                                supportEmail={supportEmail}
                                onClick={() => {
                                    if (!onNavigate) return;
                                    if (i === 0) onNavigate('char-dham');
                                    else onNavigate('tours');
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
});

ToursSection.displayName = 'ToursSection';
