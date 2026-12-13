import { memo } from 'react';
import { useConfig, ConfigMap } from '../../contexts/ConfigContext';
import { MapPin, Mountain, Calendar, Plane, Sparkles, ArrowRight } from 'lucide-react';
import { PreviewImage } from './ui/preview-image';

// ─── Types ────────────────────────────────────────────────────────────────────

type IconName = 'pin' | 'mountain' | 'calendar' | 'plane' | 'sparkles';

interface Highlight {
    label: string;
    icon: IconName;
    configKey: string;
    defaultValue: string;
}

interface Dham {
    id: string;
    schemaId: string;
    titleKey: string;
    descKey: string;
    imgKey: string;
    img2Key: string;
    img3Key: string;
    seoHeading: string;
    defaultTitle: string;
    defaultDesc: string;
    highlights: Highlight[];
    fallbackImages: [string, string, string];
}

interface CharDhamSectionProps {
    onViewHelicopters?: () => void;
    onBookNowClick?: (route?: any) => void;
}

// ─── Per-Dham static metadata (configurable via config keys, highlights as defaults) ─

const DESTINATIONS: Dham[] = [
    {
        id: 'yamunotri',
        schemaId: 'yamunotri-temple',
        titleKey: 'charDhamYamunotriTitle',
        descKey: 'charDhamYamunotriDesc',
        imgKey: 'charDhamYamunotriImg',
        img2Key: 'charDhamYamunotriImg2',
        img3Key: 'charDhamYamunotriImg3',
        seoHeading: 'Yamunotri — Char Dham Pilgrimage & Helicopter Guide',
        defaultTitle: 'Yamunotri',
        defaultDesc:
            'Yamunotri is the westernmost shrine of the Char Dham circuit and the sacred source of the river Yamuna. Situated at 3,293 metres in the Uttarkashi district of Uttarakhand, the temple is dedicated to Goddess Yamuna. Pilgrims traditionally offer rice and potatoes cooked in the Surya Kund hot spring as prasad — a ritual deeply embedded in Himalayan devotion. The trail to Yamunotri passes through dense forests of rhododendron and alpine meadows, making it a serene spiritual journey.',
        highlights: [
            { label: 'Location', icon: 'pin', configKey: 'charDhamYamunotriLocation', defaultValue: 'Uttarkashi district, Uttarakhand' },
            { label: 'Altitude', icon: 'mountain', configKey: 'charDhamYamunotriAltitude', defaultValue: '3,293 m (10,804 ft)' },
            { label: 'Best Season', icon: 'calendar', configKey: 'charDhamYamunotriBestSeason', defaultValue: 'May – June · Sep – Nov' },
            { label: 'Helicopter Access', icon: 'plane', configKey: 'charDhamYamunotriHelicopter', defaultValue: 'From Dehradun (Sahastradhara)' },
            { label: 'Presiding Deity', icon: 'sparkles', configKey: 'charDhamYamunotriDeity', defaultValue: 'Goddess Yamuna' },
        ],
        fallbackImages: [
            '/images/chardham/y.webp',
            '/images/chardham/y2.webp',
            '/images/chardham/y3.webp',
        ],
    },
    {
        id: 'gangotri',
        schemaId: 'gangotri-temple',
        titleKey: 'charDhamGangotriTitle',
        descKey: 'charDhamGangotriDesc',
        imgKey: 'charDhamGangotriImg',
        img2Key: 'charDhamGangotriImg2',
        img3Key: 'charDhamGangotriImg3',
        seoHeading: 'Gangotri — Char Dham Pilgrimage & Helicopter Guide',
        defaultTitle: 'Gangotri',
        defaultDesc:
            'Gangotri marks the origin of the river Ganga (Bhagirathi) and stands as one of the four sacred sites of the Char Dham pilgrimage. Nestled at 3,048 metres in Uttarkashi district, the temple is dedicated to Goddess Ganga. The nearby Gaumukh glacier — the true source of the Ganges at 4,023 metres — draws both devout pilgrims and seasoned trekkers seeking a connection with the Himalayan wilderness. The Bhagirathi valley surrounding Gangotri is renowned for its pristine natural beauty.',
        highlights: [
            { label: 'Location', icon: 'pin', configKey: 'charDhamGangotriLocation', defaultValue: 'Uttarkashi district, Uttarakhand' },
            { label: 'Altitude', icon: 'mountain', configKey: 'charDhamGangotriAltitude', defaultValue: '3,048 m (10,000 ft)' },
            { label: 'Best Season', icon: 'calendar', configKey: 'charDhamGangotribestSeason', defaultValue: 'May – June · Sep – Oct' },
            { label: 'Helicopter Access', icon: 'plane', configKey: 'charDhamGangotriHelicopter', defaultValue: 'From Harsil / Dehradun' },
            { label: 'Presiding Deity', icon: 'sparkles', configKey: 'charDhamGangotriDeity', defaultValue: 'Goddess Ganga (Bhagirathi)' },
        ],
        fallbackImages: [
            '/images/chardham/g1.webp',
            '/images/chardham/g2.webp',
            '/images/chardham/g3.webp',
        ],
    },
    {
        id: 'kedarnath',
        schemaId: 'kedarnath-temple',
        titleKey: 'charDhamKedarnathTitle',
        descKey: 'charDhamKedarnathDesc',
        imgKey: 'charDhamKedarnathImg',
        img2Key: 'charDhamKedarnathImg2',
        img3Key: 'charDhamKedarnathImg3',
        seoHeading: 'Kedarnath — Char Dham Pilgrimage & Helicopter Guide',
        defaultTitle: 'Kedarnath',
        defaultDesc:
            'Kedarnath is the most revered of the four Char Dham shrines and one of the twelve Jyotirlingas of Lord Shiva. Located at 3,583 metres in the Rudraprayag district, the ancient stone temple stands on the banks of the Mandakini river, surrounded by the majestic peaks of the Kedarnath range. Helicopter services from Phata, Guptkashi, and Sitapur make this high-altitude pilgrimage accessible to devotees of all ages. The Kedarnath Wildlife Sanctuary surrounding the temple adds to its extraordinary natural setting.',
        highlights: [
            { label: 'Location', icon: 'pin', configKey: 'charDhamKedarnathLocation', defaultValue: 'Rudraprayag district, Uttarakhand' },
            { label: 'Altitude', icon: 'mountain', configKey: 'charDhamKedarnathAltitude', defaultValue: '3,583 m (11,755 ft)' },
            { label: 'Best Season', icon: 'calendar', configKey: 'charDhamKedarnathBestSeason', defaultValue: 'May – June · Sep – Oct' },
            { label: 'Helicopter Access', icon: 'plane', configKey: 'charDhamKedarnathHelicopter', defaultValue: 'Phata · Guptkashi · Sitapur helipads' },
            { label: 'Presiding Deity', icon: 'sparkles', configKey: 'charDhamKedarnathDeity', defaultValue: 'Lord Shiva (Jyotirlinga)' },
        ],
        fallbackImages: [
            '/images/chardham/k1.webp',
            '/images/chardham/k2.webp',
            '/images/chardham/k3.webp',
        ],
    },
    {
        id: 'badrinath',
        schemaId: 'badrinath-temple',
        titleKey: 'charDhamBadrinathTitle',
        descKey: 'charDhamBadrinathDesc',
        imgKey: 'charDhamBadrinathImg',
        img2Key: 'charDhamBadrinathImg2',
        img3Key: 'charDhamBadrinathImg3',
        seoHeading: 'Badrinath — Char Dham Pilgrimage & Helicopter Guide',
        defaultTitle: 'Badrinath',
        defaultDesc:
            'Badrinath is the northernmost of the four Char Dham shrines and one of the 108 Divya Desams sacred to Lord Vishnu. Situated at 3,133 metres in the Chamoli district, the temple of Badrinarayan stands on the banks of the Alaknanda river, flanked by the Nar and Narayan mountain ranges. The Tapt Kund hot spring and the Brahmakapal plateau add to the spiritual richness of this timeless pilgrimage site. Valley of Flowers National Park lies just 25 km away, offering spectacular Himalayan biodiversity.',
        highlights: [
            { label: 'Location', icon: 'pin', configKey: 'charDhamBadrinathLocation', defaultValue: 'Chamoli district, Uttarakhand' },
            { label: 'Altitude', icon: 'mountain', configKey: 'charDhamBadrinathAltitude', defaultValue: '3,133 m (10,279 ft)' },
            { label: 'Best Season', icon: 'calendar', configKey: 'charDhamBadrinathBestSeason', defaultValue: 'May – June · Sep – Nov' },
            { label: 'Helicopter Access', icon: 'plane', configKey: 'charDhamBadrinathHelicopter', defaultValue: 'From Haridwar / Dehradun' },
            { label: 'Presiding Deity', icon: 'sparkles', configKey: 'charDhamBadrinathDeity', defaultValue: 'Lord Vishnu (Badrinarayan)' },
        ],
        fallbackImages: [
            '/images/chardham/b1.webp',
            '/images/chardham/b2.webp',
            '/images/chardham/b3.webp',
        ],
    },
];

// ─── Schema.org JSON-LD ───────────────────────────────────────────────────────

const TouristAttractionSchema = memo(({
    items,
}: {
    items: Array<{ id: string; name: string; description: string; image: string }>;
}) => {
    const schema = {
        '@context': 'https://schema.org',
        '@graph': items.map((d) => ({
            '@type': 'TouristAttraction',
            '@id': `https://mapsmyway.com/destinations/${d.id}`,
            name: d.name,
            description: d.description,
            image: d.image.startsWith('http') ? d.image : `https://mapsmyway.com${d.image}`,
            touristType: 'Religious pilgrimage',
            containedInPlace: {
                '@type': 'Place',
                name: 'Uttarakhand, India',
                address: { '@type': 'PostalAddress', addressRegion: 'Uttarakhand', addressCountry: 'IN' },
            },
        })),
    };
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
});

TouristAttractionSchema.displayName = 'TouristAttractionSchema';

// ─── Icon Renderer ────────────────────────────────────────────────────────────

const ICON_MAP: Record<IconName, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
    pin: MapPin,
    mountain: Mountain,
    calendar: Calendar,
    plane: Plane,
    sparkles: Sparkles,
};

function HLIcon({ name }: { name: IconName }) {
    const Icon = ICON_MAP[name];
    return <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
}

// ─── Image Gallery ────────────────────────────────────────────────────────────

const ImageGallery = memo(({ images, title }: { images: string[]; title: string }) => {
    const [primary, ...rest] = images.filter(Boolean);
    return (
        <div className="flex flex-col gap-2.5">
            {/* Primary image */}
            <div className="overflow-hidden rounded-2xl bg-slate-100">
                <PreviewImage
                    src={primary}
                    alt={`${title} — pilgrimage site, Uttarakhand`}
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                    decoding="async"
                    width={900}
                    height={675}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                />
            </div>
            {/* Supplemental images */}
            {rest.length > 0 && (
                <div className={`grid gap-2.5 ${rest.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {rest.map((src, i) => (
                        <div key={i} className="overflow-hidden rounded-xl bg-slate-100">
                            <PreviewImage
                                src={src}
                                alt={`${title} — scenic view ${i + 2}`}
                                className="w-full aspect-square object-cover"
                                loading="lazy"
                                decoding="async"
                                width={600}
                                height={600}
                                sizes="(max-width: 1024px) 50vw, 22vw"
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

ImageGallery.displayName = 'ImageGallery';

// ─── Dham Block ───────────────────────────────────────────────────────────────

const DhamBlock = memo(({
    dham,
    index,
    config,
    onViewHelicopters,
}: {
    dham: Dham;
    index: number;
    config: ConfigMap;
    onViewHelicopters?: () => void;
}) => {
    const title = String(config[dham.titleKey] || dham.defaultTitle);
    const desc = String(config[dham.descKey] || dham.defaultDesc);
    const img1 = String(config[dham.imgKey] || dham.fallbackImages[0]);
    const img2 = String(config[dham.img2Key] || dham.fallbackImages[1]);
    const img3 = String(config[dham.img3Key] || dham.fallbackImages[2]);
    const images = [img1, img2, img3].filter(Boolean);

    // Even index → image left, Odd index → image right
    const isImageLeft = index % 2 === 0;

    return (
        <article
            id={`dham-${dham.id}`}
            className={`py-14 sm:py-20 transition-colors duration-500`}
            style={{ backgroundColor: index % 2 === 0 ? 'var(--background)' : 'var(--section-bg)' }}
            aria-labelledby={`dham-heading-${dham.id}`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div
                    className={`flex flex-col gap-10 lg:gap-16 items-start lg:items-center ${isImageLeft ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                >
                    {/* Image column */}
                    <div className="w-full lg:w-[45%] shrink-0">
                        <ImageGallery images={images} title={title} />
                    </div>

                    {/* Content column */}
                    <div className="flex-1 min-w-0">
                        {/* Eyebrow */}
                        <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-3" style={{ color: 'var(--accent-bg)' }}>
                            Char Dham · {index + 1} of 4
                        </p>

                        {/* SEO H2 */}
                        <h2
                            id={`dham-heading-${dham.id}`}
                            className="text-2xl sm:text-3xl font-bold leading-snug mb-4"
                        >
                            {dham.seoHeading}
                        </h2>

                        {/* Description */}
                        <p className="opacity-70 text-sm sm:text-base leading-relaxed mb-7">
                            {desc}
                        </p>

                        {/* Key Highlights */}
                        <div className="mb-7">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
                                Key Highlights
                            </h3>
                            <ul className="space-y-2.5" aria-label={`Key highlights for ${title}`}>
                                {dham.highlights.map((h) => {
                                    const value = String(config[h.configKey] || h.defaultValue);
                                    return (
                                        <li key={h.label} className="flex items-start gap-3 text-sm">
                                            <span
                                                className="w-6 h-6 mt-0.5 rounded-md flex items-center justify-center shrink-0"
                                                style={{ backgroundColor: 'rgba(var(--primary), 0.1)', color: 'var(--accent-bg)' }}
                                                aria-hidden="true"
                                            >
                                                <HLIcon name={h.icon} />
                                            </span>
                                            <span>
                                                <span className="font-medium text-slate-700">{h.label}:</span>{' '}
                                                <span className="text-slate-500">{value}</span>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        {/* CTA – only shown when handler is provided */}
                        {onViewHelicopters && (
                            <button
                                onClick={() => {
                                    window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: `Helicopter to ${title}` }));
                                }}
                                className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2"
                                style={{ backgroundColor: 'var(--accent-bg)' }}
                                aria-label={`Enquire about helicopter to ${title}`}
                            >
                                Enquire Now
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
});

DhamBlock.displayName = 'DhamBlock';

// ─── Main Export ──────────────────────────────────────────────────────────────

export const CharDhamSection = memo(({ onViewHelicopters, onBookNowClick: _onBookNowClick }: CharDhamSectionProps) => {
    const { config } = useConfig();

    const sectionTitle = String(config.charDhamSectionTitle || 'The Four Sacred Dhams of Uttarakhand');
    const sectionSubtitle = String(
        config.charDhamSectionSubtitle ||
        'Yamunotri · Gangotri · Kedarnath · Badrinath — four divine shrines in the Garhwal Himalayas, each a gateway to spiritual renewal.',
    );

    // Schema data constructed from live config + defaults
    const schemaItems = DESTINATIONS.map((d) => ({
        id: d.schemaId,
        name: String(config[d.titleKey] || d.defaultTitle),
        description: String(config[d.descKey] || d.defaultDesc),
        image: String(config[d.imgKey] || d.fallbackImages[0]),
    }));

    return (
        <section aria-labelledby="chardham-section-heading">
            <TouristAttractionSchema items={schemaItems} />

            {/* Section header */}
            <div className="py-10 sm:py-14 text-center transition-colors duration-500" style={{ backgroundColor: 'var(--background)' }}>
                <div className="max-w-3xl mx-auto px-4 sm:px-6">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
                        Sacred Pilgrimage
                    </p>
                    <h2
                        id="chardham-section-heading"
                        className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-tight"
                    >
                        {sectionTitle}
                    </h2>
                    <p className="opacity-70 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                        {sectionSubtitle}
                    </p>
                </div>
            </div>

            {/* Vertical dham blocks */}
            {DESTINATIONS.map((dham, i) => (
                <DhamBlock
                    key={dham.id}
                    dham={dham}
                    index={i}
                    config={config}
                    onViewHelicopters={onViewHelicopters}
                />
            ))}
        </section>
    );
});

CharDhamSection.displayName = 'CharDhamSection';
