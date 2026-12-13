import { useEffect, useRef, useState } from 'react';
import { Timer, ShieldCheck, Package, CloudSun, Heart, BadgeCheck } from 'lucide-react';
import { useConfig } from '../../contexts/ConfigContext';

// ─── Icon map ─────────────────────────────────────────────────────────────────

const SERVICE_ICONS = [Timer, ShieldCheck, Package, CloudSun, Heart, BadgeCheck] as const;

const SERVICE_KEYS = [
    { title: 'heliService1Title', desc: 'heliService1Desc' },
    { title: 'heliService2Title', desc: 'heliService2Desc' },
    { title: 'heliService3Title', desc: 'heliService3Desc' },
    { title: 'heliService4Title', desc: 'heliService4Desc' },
    { title: 'heliService5Title', desc: 'heliService5Desc' },
    { title: 'heliService6Title', desc: 'heliService6Desc' },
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

// ─── Service Card ─────────────────────────────────────────────────────────────

function ServiceCard({ title, desc, Icon, index, inView }: {
    title: string; desc: string; Icon: typeof SERVICE_ICONS[number]; index: number; inView: boolean;
}) {
    return (
        <div
            className="border rounded-2xl p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
            style={{
                transitionDelay: inView ? `${index * 80}ms` : '0ms',
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(24px)',
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border)'
            }}
        >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: 'rgba(var(--primary), 0.1)' }}>
                <Icon className="h-5 w-5" style={{ color: 'var(--accent-bg)' }} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold mb-2">{title}</h3>
            <p className="text-sm opacity-60 leading-relaxed">{desc}</p>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function HelicopterServicesSection() {
    const { config } = useConfig();
    const { ref, inView } = useInView();

    const sectionTitle = String(config.heliSectionTitle || 'Our Helicopter Services');
    const sectionSubtitle = String(config.heliSectionSubtitle || '');

    return (
        <section
            className="py-16 sm:py-24 transition-colors duration-500"
            style={{ backgroundColor: 'var(--section-bg)' }}
            aria-labelledby="heli-services-heading"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {/* Header */}
                <div className="text-center mb-12 sm:mb-16">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
                        Aerial Transport
                    </p>
                    <h2
                        id="heli-services-heading"
                        className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-tight"
                    >
                        {sectionTitle}
                    </h2>
                    <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                        {sectionSubtitle}
                    </p>
                </div>

                {/* Card Grid */}
                <div
                    ref={ref}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
                    style={{ transition: 'none' }}
                >
                    {SERVICE_KEYS.map(({ title: tKey, desc: dKey }, i) => {
                        const Icon = SERVICE_ICONS[i];
                        return (
                            <ServiceCard
                                key={tKey}
                                title={String(config[tKey] || '')}
                                desc={String(config[dKey] || '')}
                                Icon={Icon}
                                index={i}
                                inView={inView}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
